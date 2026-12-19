#!/usr/bin/env bash
# Keep one open issue per check: open or update it with the report, or close it when the report is empty.
# Usage: update_issue.sh <title> <report.md>. Needs GH_TOKEN and GH_REPO.
set -euo pipefail

title=$1
report=$2

number=$(TITLE="$title" gh issue list --state open --search "in:title \"$title\"" --json number,title --jq "map(select(.title == env.TITLE))[0].number // empty")

if [ -s "$report" ]; then
  if [ -n "$number" ]; then
    gh issue edit "$number" --body-file "$report"
    echo "Updated issue #$number."
  else
    gh issue create --title "$title" --body-file "$report"
  fi
elif [ -n "$number" ]; then
  gh issue close "$number" --comment "The latest run found nothing to fix. ${RUN_URL:-}"
  echo "Closed issue #$number."
else
  echo "Nothing to report, and no open issue."
fi
