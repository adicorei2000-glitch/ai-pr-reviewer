import json
import unittest
from unittest.mock import Mock, patch

import review


class DiffLineTests(unittest.TestCase):
    def test_parse_added_lines_tracks_new_file_lines(self):
        diff = """### src/totals.py (modified)
@@ -1,3 +1,4 @@
 def total(items, rate):
-    return sum(items) * rate
+    subtotal = sum(items)
+    return subtotal * rate
     return 0
"""

        self.assertEqual(review.parse_added_lines(diff), {"src/totals.py": {2, 3}})

    def test_prompt_emphasizes_math_and_boundary_regressions(self):
        prompt = review.build_review_prompt("diff", {"src/totals.py": {8}})

        self.assertIn("Sonli formulalarda nol, manfiy va katta qiymatlar", prompt)
        self.assertIn("foiz, soliq, chegirma", prompt)
        self.assertIn("src/totals.py: 8", prompt)
        self.assertIn("ishonchsiz kod ma’lumoti", prompt)


class StructuredReviewTests(unittest.TestCase):
    def test_only_changed_lines_become_inline_findings(self):
        payload = {
            "summary": "Ikki muammo topildi.",
            "findings": [
                {
                    "path": "src/totals.py",
                    "line": 8,
                    "severity": "high",
                    "confidence": "high",
                    "title": "Tax formula",
                    "body": "Jami noto‘g‘ri hisoblanadi.",
                },
                {
                    "path": "src/totals.py",
                    "line": 4,
                    "severity": "medium",
                    "confidence": "medium",
                    "title": "Unchanged line",
                    "body": "This line was not changed.",
                },
                {
                    "path": "other.py",
                    "line": 2,
                    "severity": "critical",
                    "confidence": "high",
                    "title": "Wrong path",
                    "body": "This path was not in the diff.",
                },
            ],
        }

        result = review.parse_review_response(json.dumps(payload), {"src/totals.py": {8}})

        self.assertEqual([item["title"] for item in result["findings"]], ["Tax formula"])
        self.assertEqual(len(result["unplaced"]), 2)

    def test_inline_comment_includes_severity_and_confidence(self):
        comment = review.format_finding(
            {
                "severity": "high",
                "confidence": "high",
                "title": "Manfiy summa",
                "body": "Tekshiruvdan o‘tmaydi.",
            }
        )

        self.assertIn("Yuqori jiddiylik", comment)
        self.assertIn("Yuqori ishonch", comment)
        self.assertIn(review.INLINE_MARKER, comment)

    def test_summary_keeps_findings_beyond_inline_limit_visible(self):
        findings = [
            {
                "path": "src/file.py",
                "line": number,
                "severity": "medium",
                "confidence": "high",
                "title": f"Finding {number}",
                "body": "Concrete impact.",
            }
            for number in range(1, review.MAX_INLINE_COMMENTS + 2)
        ]

        summary = review.format_review_summary({"summary": "Issues found", "findings": findings, "unplaced": []})

        self.assertIn("20 tasi", summary)
        self.assertIn("Qatorga biriktirib bo‘lmadi", summary)
        self.assertIn("Finding 21", summary)

    @patch("review.requests.post")
    def test_inline_review_targets_only_current_changed_line(self, post):
        post.return_value = Mock(ok=True)
        finding = {
            "path": "src/totals.py",
            "line": 8,
            "severity": "medium",
            "confidence": "medium",
            "title": "Wrong total",
            "body": "Tax is omitted.",
        }
        review.post_inline_review(
            "owner/repo",
            12,
            "token",
            "abc123",
            {"summary": "One finding", "findings": [finding]},
        )

        url = post.call_args.args[0]
        kwargs = post.call_args.kwargs
        self.assertTrue(url.endswith("/pulls/12/reviews"))
        self.assertEqual(kwargs["json"]["commit_id"], "abc123")
        self.assertEqual(kwargs["json"]["event"], "COMMENT")
        self.assertEqual(
            kwargs["json"]["comments"],
            [{"path": "src/totals.py", "line": 8, "side": "RIGHT", "body": review.format_finding(finding)}],
        )


if __name__ == "__main__":
    unittest.main()
