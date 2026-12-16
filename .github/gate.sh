#!/usr/bin/env bash
# CI's `ci` job, the one required check of master. NEEDS is `toJSON(needs)` of that job. It is red when a needed job
# failed or was cancelled, when `lanes` or `check` did not succeed, and when a job was skipped for any reason but
# one: `lanes` succeeded and said its lane was not touched. A job added to `needs` gets its lane in `lane_of`; without
# one its skip is red.
#
# One case differs: a push to master whose tree is exactly the tree of the merged pull request's green head. Its job
# `proven` (scripts/ci-proven.ts) then outputs the id of that run and succeeds, and the matrix is skipped on purpose.
# That stands only while `proven` succeeded with a non-empty `run` and no needed job failed or was cancelled; with an
# empty `run` (or `proven` not succeeding) the rules above hold unchanged, `proven` itself judging nothing.
set -euo pipefail

needs=${NEEDS:?NEEDS is toJSON(needs) of the ci job}
failed=0

result() { jq -r --arg job "$1" '.[$job].result // "missing"' <<<"$needs"; }

# The lane of .github/lanes whose output selects a job, as ci.yml's `if` of that job says.
lane_of() {
    case "$1" in
        site | arena) echo "$1" ;;
        ui | image | e2e | polish | lab-room) echo app ;;
    esac
}

proven_run=$(jq -r '.proven.outputs.run // ""' <<<"$needs")

if [ -n "$proven_run" ] && [ "$(result proven)" = success ]; then
    while IFS=$'\t' read -r job outcome; do
        case "$outcome" in
            success | skipped) ;;
            *)
                echo "ci: $job is '$outcome'"
                failed=1
                ;;
        esac
    done < <(jq -r 'to_entries[] | [.key, .value.result] | @tsv' <<<"$needs")
    if [ "$failed" -ne 0 ]; then
        echo "ci: red"
        exit 1
    fi
    echo "ci: green, standing on the green run $proven_run of the merged pull request's head"
    exit 0
fi

for job in lanes check; do
    if [ "$(result "$job")" != success ]; then
        echo "ci: $job is '$(result "$job")', not success"
        failed=1
    fi
done

lanes_ok=$([ "$(result lanes)" = success ] && echo true || echo false)
while IFS=$'\t' read -r job outcome; do
    # `proven` is an optimisation that judged nothing here: its result decides nothing.
    [ "$job" = proven ] && continue
    case "$outcome" in
        success) echo "ci: $job passed" ;;
        skipped)
            lane=$(lane_of "$job")
            said=$(jq -r --arg lane "$lane" '.lanes.outputs[$lane] // ""' <<<"$needs")
            if [ "$lanes_ok" = false ]; then
                echo "ci: $job skipped while lanes did not succeed"
                failed=1
            elif [ "$said" = false ]; then
                echo "ci: $job skipped, its lane was not touched"
            else
                echo "ci: $job skipped while lanes said '${said:-nothing}' for its lane '${lane:-none}'"
                failed=1
            fi
            ;;
        *)
            echo "ci: $job is '$outcome'"
            failed=1
            ;;
    esac
done < <(jq -r 'to_entries[] | [.key, .value.result] | @tsv' <<<"$needs")

if [ "$failed" -ne 0 ]; then
    echo "ci: red"
    exit 1
fi
echo "ci: green"
