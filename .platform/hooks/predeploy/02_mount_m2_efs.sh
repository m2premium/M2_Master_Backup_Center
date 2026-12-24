#!/bin/bash
set -euo pipefail

echo "[EB Pre-Deploy Hook] Verifying Amazon EFS persistent vault mount..."

if [ -x /usr/local/bin/m2-mount-efs-vault.sh ]; then
  /usr/local/bin/m2-mount-efs-vault.sh
  exit $?
fi

echo "[EB Pre-Deploy Hook] FATAL: /usr/local/bin/m2-mount-efs-vault.sh helper missing." >&2
exit 1
