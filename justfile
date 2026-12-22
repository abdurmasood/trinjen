# List available commands
default:
    @just --list

# Install dependencies
install:
    bun install

# Start the dev server, e.g. `just dev --port 3001`
dev *args:
    bun run dev {{ args }}

# Build for production
build:
    bun run build

# Build, then serve the production version, e.g. `just preview --port 3001`
preview *args: build
    bun run start {{ args }}

# Lint the code
lint *args:
    bun run lint {{ args }}

# Check types
typecheck:
    bunx next typegen
    bunx tsc --noEmit

# Run every check before pushing (the build also checks types)
check: lint build
