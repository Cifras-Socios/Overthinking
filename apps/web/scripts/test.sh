#!/usr/bin/env bash
# Roda todos os testes unitários uma vez (sem watch mode)
# Uso: ./scripts/test.sh [--coverage] [--verbose]
#
# Equivalente a: pnpm test:ci

set -e

cd "$(dirname "$0")/.."

EXTRA_ARGS=""

for arg in "$@"; do
  case "$arg" in
    --coverage) EXTRA_ARGS="$EXTRA_ARGS --coverage=true" ;;
    --verbose)  EXTRA_ARGS="$EXTRA_ARGS --reporters=verbose" ;;
  esac
done

echo "▶  Executando testes unitários (sem watch)..."
pnpm ng test --watch=false $EXTRA_ARGS

echo "✅ Testes concluídos."
