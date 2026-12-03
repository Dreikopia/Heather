#!/usr/bin/env bash
#
# worktree.sh - Create and manage Git worktrees for this Laravel repo.
#
# Usage:
#   ./worktree.sh <branch>              Create a worktree + new branch only
#   ./worktree.sh <branch> --setup      Worktree + Laravel setup (.env, composer, npm)
#   ./worktree.sh <branch> --setup --build
#   ./worktree.sh <branch> --setup --migrate
#   ./worktree.sh <branch> --existing   Worktree from an existing branch
#   ./worktree.sh --copy-env ...        Copy main's .env instead of .env.example
#   ./worktree.sh --help
#
set -Eeuo pipefail

# -----------------------------------------------------------------------------
# Configuration
# -----------------------------------------------------------------------------
SCRIPT_NAME="$(basename "$0")"
HERD_ROOT="${HERD_ROOT:-/c/Users/ADMIN/Herd}"

# -----------------------------------------------------------------------------
# Helpers
# -----------------------------------------------------------------------------
info()  { printf '%b\n' "[info]  $*"; }
success() { printf '%b\n' "[ok]    $*"; }
warn()  { printf '%b\n' "[warn]  $*" >&2; }
die()   { printf '%b\n' "[error] $*" >&2; exit 1; }

require_command() {
    local cmd="$1"
    if ! command -v "$cmd" >/dev/null 2>&1; then
        die "required command not found on PATH: '$cmd'"
    fi
}

usage() {
    cat <<EOF
Usage: $SCRIPT_NAME <branch> [options]

Create a Git worktree for a branch. By default only the worktree and branch
are created - no dependencies are installed.

Options:
  --setup        Run Laravel setup (.env, composer install, npm ci) in the new worktree.
  --build        Run \`npm run build\` after setup. Requires --setup.
  --migrate      Run \`php artisan migrate\` after setup. Requires --setup.
  --copy-env     Copy the .env file from the main worktree instead of .env.example.
                 Never overwrites an existing .env. APP_URL is rewritten to the new Herd URL.
  --existing     Check out an existing local branch instead of creating a new one.
  --help         Show this help message.

Examples:
  $SCRIPT_NAME feature/weather
  $SCRIPT_NAME feature/weather --setup
  $SCRIPT_NAME feature/weather --setup --build
  $SCRIPT_NAME feature/weather --existing
EOF
    exit 0
}

err_trap() {
    local line="$1"
    die "failed at line $line"
}
trap 'err_trap $LINENO' ERR

# -----------------------------------------------------------------------------
# Argument parsing
# -----------------------------------------------------------------------------
BRANCH=""
MODE="new"
SETUP=0
BUILD=0
MIGRATE=0
COPY_ENV=0

while [[ $# -gt 0 ]]; do
    case "$1" in
        --help|-h)
            usage
            ;;
        --setup)
            SETUP=1
            shift
            ;;
        --build)
            BUILD=1
            shift
            ;;
        --migrate)
            MIGRATE=1
            shift
            ;;
        --copy-env)
            COPY_ENV=1
            shift
            ;;
        --existing)
            MODE="existing"
            shift
            ;;
        --*)
            die "unknown option: $1"
            ;;
        -*)
            die "unknown option: $1"
            ;;
        *)
            if [[ -z "$BRANCH" ]]; then
                BRANCH="$1"
            else
                die "unexpected argument: $1"
            fi
            shift
            ;;
    esac
done

if [[ -z "$BRANCH" ]]; then
    die "no branch name provided. Run '$SCRIPT_NAME --help' for usage."
fi

if [[ "$BUILD" -eq 1 && "$SETUP" -eq 0 ]]; then
    die "--build requires --setup"
fi

if [[ "$MIGRATE" -eq 1 && "$SETUP" -eq 0 ]]; then
    die "--migrate requires --setup"
fi

# -----------------------------------------------------------------------------
# Discovery: locate the main worktree
# -----------------------------------------------------------------------------
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    die "must be run from inside a Git worktree"
fi

MAIN_WORKTREE="$(git worktree list --porcelain | awk '
    /^worktree / { path=$2 }
    /^HEAD /     { if (path != "") { print path; exit } }
')"

if [[ -z "$MAIN_WORKTREE" ]]; then
    die "could not determine the main worktree from 'git worktree list --porcelain'"
fi

# Normalize to an absolute path (handles Git Bash /c/... on Windows)
MAIN_WORKTREE="$(cd "$MAIN_WORKTREE" && pwd -W 2>/dev/null || pwd)"

MAIN_NAME="$(basename "$MAIN_WORKTREE")"
PARENT_DIR="$(dirname "$MAIN_WORKTREE")"

info "main worktree : $MAIN_WORKTREE"

# -----------------------------------------------------------------------------
# Branch name validation
# -----------------------------------------------------------------------------
if ! git -C "$MAIN_WORKTREE" check-ref-format --branch "$BRANCH" >/dev/null 2>&1; then
    die "invalid Git branch name: '$BRANCH'"
fi

# -----------------------------------------------------------------------------
# Target worktree path
#   e.g. heather + feature/weather -> <parent>/heather--feature-weather
# -----------------------------------------------------------------------------
BRANCH_SLUG="$(printf '%s' "$BRANCH" | tr '/' '-')"
TARGET="$PARENT_DIR/$MAIN_NAME--$BRANCH_SLUG"

info "target        : $TARGET"

# -----------------------------------------------------------------------------
# Duplicate prevention
# -----------------------------------------------------------------------------
if [[ -e "$TARGET" ]]; then
    die "target directory already exists: $TARGET"
fi

if [[ "$MODE" == "new" ]]; then
    if git -C "$MAIN_WORKTREE" rev-parse --verify --quiet "refs/heads/$BRANCH" >/dev/null 2>&1; then
        die "branch '$BRANCH' already exists. Use '--existing' to check it out."
    fi
else
    if ! git -C "$MAIN_WORKTREE" rev-parse --verify --quiet "refs/heads/$BRANCH" >/dev/null 2>&1; then
        die "branch '$BRANCH' does not exist locally. Create it first, or drop '--existing'."
    fi
fi

# -----------------------------------------------------------------------------
# Create the worktree
# -----------------------------------------------------------------------------
if [[ "$MODE" == "new" ]]; then
    info "creating branch '$BRANCH' and worktree at $TARGET ..."
    git -C "$MAIN_WORKTREE" worktree add -b "$BRANCH" "$TARGET" HEAD
else
    info "checking out existing branch '$BRANCH' into worktree at $TARGET ..."
    git -C "$MAIN_WORKTREE" worktree add "$TARGET" "$BRANCH"
fi

success "worktree created: $TARGET (branch: $BRANCH)"

# -----------------------------------------------------------------------------
# Optional Laravel setup
# -----------------------------------------------------------------------------
if [[ "$SETUP" -eq 1 ]]; then
    info "starting Laravel setup in $TARGET ..."

    require_command composer
    require_command npm
    require_command php

    # --- Environment configuration ---
    ENV_FILE="$TARGET/.env"
    ENV_EXAMPLE="$TARGET/.env.example"

    if [[ -f "$ENV_FILE" ]]; then
        info ".env already exists - skipping (never overwritten)"
    elif [[ "$COPY_ENV" -eq 1 ]]; then
        MAIN_ENV="$MAIN_WORKTREE/.env"
        if [[ ! -f "$MAIN_ENV" ]]; then
            die "--copy-env requested but main worktree has no .env: $MAIN_ENV"
        fi
        cp "$MAIN_ENV" "$ENV_FILE"
        # Rewrite only APP_URL to the new worktree's Herd URL.
        # Shell heredoc with ${TARGET##*/} expands at runtime; sed literal below is fine.
        WORKTREE_NAME="$(basename "$TARGET")"
        HERD_URL="http://${WORKTREE_NAME}.test"
        if sed -i "s#^APP_URL=.*#APP_URL=${HERD_URL}#" "$ENV_FILE" 2>/dev/null; then
            info "copied .env from main worktree; APP_URL -> $HERD_URL"
        else
            warn "copied .env from main worktree but could not set APP_URL"
        fi
        warn "copied .env shares the main worktree's database credentials (mysql/heather)"
    elif [[ -f "$ENV_EXAMPLE" ]]; then
        cp "$ENV_EXAMPLE" "$ENV_FILE"
        info "copied .env.example to .env"
    else
        die "no .env and no .env.example found in $TARGET"
    fi

    # --- APP_KEY ---
    APP_KEY_VALUE="$(grep -E '^APP_KEY=' "$ENV_FILE" 2>/dev/null | cut -d= -f2- || true)"
    if [[ -z "$APP_KEY_VALUE" ]]; then
        info "APP_KEY not configured - generating ..."
        php -d variables_order=EGPCS "$TARGET/artisan" key:generate --no-interaction --ansi
        success "APP_KEY generated"
    else
        info "APP_KEY already configured - skipping"
    fi

    # --- PHP dependencies ---
    info "running composer install ..."
    (cd "$TARGET" && composer install --no-interaction --no-ansi)
    success "composer install complete"

    # --- JavaScript dependencies ---
    if [[ -f "$TARGET/package-lock.json" ]]; then
        info "running npm ci ..."
        (cd "$TARGET" && npm ci --no-audit --no-fund)
    else
        warn "no package-lock.json - running npm install"
        (cd "$TARGET" && npm install --no-audit --no-fund)
    fi
    success "JavaScript dependencies installed"

    # --- Static database check (never creates, drops, or migrates) ---
    DB_CONN="$(grep -E '^DB_CONNECTION=' "$ENV_FILE" 2>/dev/null | cut -d= -f2- || true)"
    case "$DB_CONN" in
        sqlite)
            DB_FILE="$TARGET/database/database.sqlite"
            if [[ -f "$DB_FILE" ]]; then
                info "sqlite database present: $DB_FILE"
            else
                warn "sqlite database not found: $DB_FILE"
                warn "create it manually, then run migrations if desired:"
                warn "  touch \"$DB_FILE\""
                warn "  php -d variables_order=EGPCS \"$TARGET/artisan\" migrate --no-interaction"
            fi
            ;;
        mysql|pgsql|pgsql)
            DB_NAME="$(grep -E '^DB_DATABASE=' "$ENV_FILE" 2>/dev/null | cut -d= -f2- || true)"
            DB_HOST="$(grep -E '^DB_HOST=' "$ENV_FILE" 2>/dev/null | cut -d= -f2- || true)"
            info "database connection: $DB_CONN @ ${DB_HOST:-localhost} database '${DB_NAME:-unset}'"
            warn "live database not checked - verify credentials can connect before migrating"
            ;;
        *)
            info "database connection: ${DB_CONN:-unset}"
            ;;
    esac

    success "Laravel setup complete"
fi

# -----------------------------------------------------------------------------
# Optional frontend build
# -----------------------------------------------------------------------------
if [[ "$BUILD" -eq 1 ]]; then
    info "building frontend assets ..."
    (cd "$TARGET" && npm run build --no-audit --no-fund)
    success "frontend assets built"
fi

# -----------------------------------------------------------------------------
# Optional migrations
# -----------------------------------------------------------------------------
if [[ "$MIGRATE" -eq 1 ]]; then
    info "running database migrations ..."
    php -d variables_order=EGPCS "$TARGET/artisan" migrate --no-interaction --ansi
    success "migrations complete"
fi

# -----------------------------------------------------------------------------
# Done
# -----------------------------------------------------------------------------
WORKTREE_NAME="$(basename "$TARGET")"
HERD_URL="http://${WORKTREE_NAME}.test"

cat <<EOF

[ok] worktree ready
    branch : $BRANCH
    path   : $TARGET
    cd     : cd "$TARGET"
    herd   : $HERD_URL

Next steps:
EOF

if [[ "$SETUP" -eq 0 ]]; then
    echo "  $SCRIPT_NAME $BRANCH --setup        # install deps later"
elif [[ "$MIGRATE" -eq 0 ]]; then
    echo "  $SCRIPT_NAME $BRANCH --setup --migrate  # run migrations"
fi
echo ""
