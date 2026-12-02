#!/usr/bin/env bash
# Run a command, keep its log + exit code + duration, and NEVER fail the job (reporting decides).
# usage: step.sh <name> <command...>
name="$1"; shift
mkdir -p "$QA_OUT/logs" "$QA_OUT/status"
start=$(date +%s)
set +e
"$@" > "$QA_OUT/logs/$name.log" 2>&1
code=$?
end=$(date +%s)
echo "$code" > "$QA_OUT/status/$name.code"
echo "$((end - start))" > "$QA_OUT/status/$name.secs"
echo "::group::$name (exit $code, $((end - start))s) – last 30 lines"
tail -n 30 "$QA_OUT/logs/$name.log"
echo "::endgroup::"
exit 0
