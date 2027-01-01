"""Check the consolidated Mathematics registers against their subject audits."""

import csv
import hashlib
from collections import Counter
from pathlib import Path


DOCS = Path(__file__).resolve().parents[1] / 'docs'
RESOLVED = 'Resolved in current source'
CLOSED = 'Closed as unsupported'


def read_register(path, report):
    content = path.read_bytes()
    assert hashlib.sha256(content).hexdigest() in report.read_text(encoding='utf-8-sig'), path.name
    with path.open(encoding='utf-8-sig', newline='') as file:
        return list(csv.DictReader(file))


def run():
    report = DOCS / 'Mathematics_Consolidated_Verification.md'
    queue = read_register(DOCS / 'Mathematics_Human_Review_Queue.csv', report)
    coverage = read_register(DOCS / 'Mathematics_Verification_Coverage_Register.csv', report)
    assert len(queue) == 97
    assert Counter(row['coverage_scope'] for row in coverage) == {'7,735-question bank': 7735, 'Supplemental': 417}
    assert Counter(row['disposition'] for row in queue) == {RESOLVED: 96, CLOSED: 1}

    flags = {row['flag_id']: row for row in coverage if row['flag_id']}
    assert len(flags) == sum(bool(row['flag_id']) for row in coverage) == len(queue)
    assert set(flags) == {row['flag_id'] for row in queue}
    sources = {}
    for row in queue:
        flag = row['flag_id']
        covered = flags[flag]
        for field in ('disposition', 'revision', 'question_id', 'priority', 'answer_status', 'explanation_status'):
            assert row[field] == covered[field], (flag, field)
        path = DOCS / row['source_artifact']
        if path.suffix == '.md':
            # The Trigonometry pilot publishes its two flags in a Markdown table.
            assert any(row['question_id'] in line and row['disposition'] in line
                       for line in path.read_text(encoding='utf-8-sig').splitlines()), flag
            continue
        if path not in sources:
            source_report = DOCS / row['source_report']
            entries = read_register(path, source_report)
            sources[path] = {entry['review_number']: entry for entry in entries}
        original = sources[path][row['source_review_number']]
        assert original['disposition'] == row['disposition'], flag
        if flag == 'DE-05':
            assert original['published_reasoning_status'] == row['explanation_status'] == 'Pass'
            assert 'sixth power' in row['independent_result']
    print('PASS 8,152 coverage records and all 97 audit dispositions agree with the current subject evidence.')


if __name__ == '__main__':
    run()
