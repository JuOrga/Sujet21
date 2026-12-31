#!/bin/sh
# Emballe un script du pont pour node, avec le esbuild que le dépôt a déjà.
# $1 : la source, $2 : la sortie
cd "$(dirname "$0")/../.."
ES=$(find node_modules/.pnpm -path '*esbuild/bin/esbuild' | sort | tail -1)
node "$ES" "$1" --bundle --platform=node --format=cjs --outfile="$2" --log-level=error \
	'--define:import.meta.env={}' '--define:import.meta.glob=RIEN' '--banner:js=const RIEN=()=>({});' --loader:.webp=dataurl --loader:.png=dataurl
