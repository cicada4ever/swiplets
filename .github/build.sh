#!/usr/bin/env bash

set -euo pipefail

bun run build
node_modules/.bin/swipt project source
