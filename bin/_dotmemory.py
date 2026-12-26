"""Private notebook transport. Only dotfiles code runs; the checkout is data."""
import fcntl
import hashlib
import json
import os
import re
import runpy
import subprocess
import sys
import tempfile
import time
import uuid
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

EMAIL = '82156528+ongkipro@users.noreply.github.com'
REMOTE = 'https://github.com/ongkipro/dotmemory.git'
ID = r'[0-9a-f]{16}'
TTL = 86400


def require(condition):
    if not condition:
        raise ValueError('Private notebook check failed')


def state(home):
    return home / '.config/ai-local/dotmemory-mind'


def private(path, folder=False):
    st = path.lstat()
    require(path.resolve() == path and st.st_uid == os.getuid() and not st.st_mode & 0o077)
    require(path.is_dir() if folder else path.is_file() and st.st_nlink == 1 and st.st_size <= 65536)
    return path


def expire(home):
    folder = state(home)
    if folder.exists():
        (private(folder, True) / 'verified').unlink(missing_ok=True)


def fresh(home):
    try:
        stamp = private(private(state(home), True) / 'verified')
        config = home / '.config/ai-local/ecosystem.json'
        cfg = json.loads(private(config).read_text()) if config.exists() or config.is_symlink() else {}
        disabled = cfg.get('disabledModules', [])
        repo = private(home / '.local/share/dot/repos/dotmemory', True)
        head = stamp.read_text()
        return (isinstance(disabled, list) and 'dotmemory' not in disabled and
                0 <= time.time() - stamp.stat().st_mtime < TTL and
                bool(re.fullmatch('[0-9a-f]{40}', head)) and
                (repo / '.git').is_dir() and not (repo / '.git').is_symlink() and
                git(repo, 'rev-parse', 'HEAD') == head and
                git(repo, 'symbolic-ref', 'HEAD') == 'refs/heads/main')
    except (OSError, RuntimeError, TypeError, ValueError, AttributeError, subprocess.SubprocessError):
        return False


def create_once(path, data):
    # Serialize creators without exposing an empty ID or partially written note.
    folder = os.open(private(path.parent, True), os.O_RDONLY | os.O_DIRECTORY)
    try:
        fcntl.flock(folder, fcntl.LOCK_EX)
        if path.exists() or path.is_symlink():
            return  # The caller validates the existing winner.
        fd, tmp = tempfile.mkstemp(dir=path.parent, prefix='.pending-')
        try:
            with os.fdopen(fd, 'wb') as out:
                out.write(data)
                out.flush()
                os.fsync(out.fileno())
            os.rename(tmp, path)
            os.fsync(folder)
        finally:
            Path(tmp).unlink(missing_ok=True)
    finally:
        os.close(folder)


def device(home):
    folder = state(home)
    require(folder.resolve() == folder)
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    marker = private(folder, True) / 'device'
    create_once(marker, uuid.uuid4().hex[:16].encode())
    key = private(marker).read_text().strip()
    require(re.fullmatch(ID, key))
    return key


def encode(note):
    require(set(note) == {'source', 'topic', 'date', 'text', 'from', 'replaces'})
    for k in ('source', 'topic'):
        require(re.fullmatch('[a-z0-9][a-z0-9_-]{0,63}', note[k]))
    require(note['source'] != 'summary' and note['from'] == [] and note['replaces'] is None)
    require(date.fromisoformat(note['date']) <= datetime.now(timezone.utc).date())
    text = note['text']
    require(isinstance(text, str) and text.strip() and len(text) <= 12000 and '\0' not in text)
    runpy.run_path(str(Path(__file__).with_name('delivery-learning')))['reject_sensitive_tree'](note)
    require(not re.search(r'(?i)\bbearer\s+\S+|\bsk-[\w-]{16,}|://[^\s/]+:[^\s/]+@|'
                          r'(?:secret|password|token|api[_-]?key|cookie)[\x22\x27]?\s*[:=]\s*\S+', text))
    return (json.dumps(note, ensure_ascii=False, indent=2) + '\n').encode()


def remember(home, source, topic, text):
    require(len(text) <= 12000)
    data = encode({'source': source, 'topic': topic, 'text': text.strip(),
                   'date': datetime.now(timezone.utc).date().isoformat(), 'from': [], 'replaces': None})
    key = device(home)
    queue = state(home) / 'approved'
    queue.mkdir(mode=0o700, exist_ok=True)
    name = key + '-' + hashlib.sha256(data).hexdigest()
    path = private(queue, True) / name
    create_once(path, data)
    require(private(path).read_bytes() == data)
    return key + '/' + name[-64:-48]


def git(repo, *args, data=None, index=None):
    env = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
    env.update(GIT_TERMINAL_PROMPT='0', GIT_NO_REPLACE_OBJECTS='1', GH_PROMPT_DISABLED='1')
    if index:
        env['GIT_INDEX_FILE'] = str(index)
    result = subprocess.run(['git', '-c', 'core.askPass=', '-c', 'credential.interactive=false',
                             '-c', 'http.followRedirects=false', *args], cwd=repo, env=env,
                            input=data or b'', capture_output=True, timeout=30, check=True)
    return result.stdout.decode().strip()


def canonical_install(home, root):
    if root != home / 'dotfiles' or root.resolve() != root or not (root / '.git').is_dir():
        return False
    try:
        return git(root, 'remote', 'get-url', '--all', 'origin').removesuffix('.git') in (
            'https://github.com/ongkipro/dotfiles', 'git@github.com:ongkipro/dotfiles')
    except (OSError, ValueError, subprocess.SubprocessError):
        return False


def owner_install(home, root):
    try:
        return canonical_install(home, root) and git(root, 'config', '--global', '--get', 'user.email') == EMAIL
    except (OSError, ValueError, subprocess.SubprocessError):
        return False


# One global migration window. Never derive it from installation or failure dates.
START = datetime(2026, 12, 26, 8, 17, 15, tzinfo=timezone.utc)
END = START + timedelta(days=30)
LEGACY = 'a42d4c7240189333756158d44dcad20e24c4e74b9164db222e5525d94ef457d7'


def campaign_active():
    return START <= datetime.now(timezone.utc) < END


def legacy_rows(home, path, approved, apply):
    import sqlite3
    from contextlib import closing

    private(path.parent, True)
    st = path.lstat()
    require(path.resolve() == path and path.is_file() and st.st_nlink == 1 and
            st.st_uid == os.getuid() and not st.st_mode & 0o077 and 0 < st.st_size <= 128 * 1024**2)
    require(not any(path.parent.glob(path.name + '-*')))
    roots = {str(home/'dotfiles/config/ai'): 'public', str(home/'Projects/dotmemory'): 'private',
             str(home/'.local/share/dot/repos/dotmemory'): 'private'}
    # No unlink, rebuild or VACUUM: a database can also contain unrelated local records.
    mode = 'rw' if apply else 'ro'
    with closing(sqlite3.connect(path.as_uri() + '?mode=' + mode, uri=True, timeout=0.2)) as db, db:
        db.execute('PRAGMA trusted_schema=OFF')
        require(db.execute('PRAGMA application_id').fetchone() == (0x41495243,))
        require(db.execute('PRAGMA journal_mode').fetchone() == ('delete',))
        db.execute('BEGIN IMMEDIATE' if apply else 'BEGIN')
        schema = dict(db.execute("SELECT name, sql FROM sqlite_master WHERE type='table'"))
        require(set(schema) == {'documents' + s for s in ('', '_config', '_content', '_data', '_docsize', '_idx')})
        require(schema['documents'] == 'CREATE VIRTUAL TABLE documents USING fts5(repo UNINDEXED, source UNINDEXED, kind UNINDEXED, run_id UNINDEXED, title, body, provenance UNINDEXED)')
        require(not db.execute("SELECT 1 FROM sqlite_master WHERE type IN ('trigger','view')").fetchone())
        ids = []
        for rowid, repo, *fields in db.execute(
                'SELECT rowid, repo, source, kind, run_id, title, body, provenance FROM documents '
                "WHERE repo IN (?,?,?) AND kind IN ('shared-memory','project-memory')", tuple(roots)):
            raw = json.dumps([roots[repo], *fields], ensure_ascii=False, separators=(',', ':')).encode()
            if hashlib.sha256(raw).hexdigest() in approved:
                ids.append((rowid,))
        if apply and ids:
            current = path.lstat()
            require(campaign_active() and not fresh(home) and os.path.samestat(st, current) and
                    current.st_ctime_ns == st.st_ctime_ns and current.st_nlink == 1)
            db.executemany('DELETE FROM documents WHERE rowid=?', ids)
            require(campaign_active())
        return len(ids)


def legacy_cleanup(home, root, apply=False):
    if not campaign_active():
        return 'inactive'
    if fresh(home):
        return 'private sync current; skipped'
    if home != Path.home().resolve() or os.environ.get('DOT_ECO_LOCAL_CONFIG') or not canonical_install(home, root):
        return 'unmanaged installation; skipped'
    import sqlite3
    try:
        data = (Path(__file__).resolve().parent.parent / 'config/ai/legacy-recall.sha256').read_bytes()
        require(hashlib.sha256(data).hexdigest() == LEGACY)
        approved = set(data.decode('ascii').splitlines())
    except (OSError, ValueError):
        return 'unverified legacy inventory; skipped'
    count = skipped = 0
    for name in ('index.sqlite3', 'dotmemory.sqlite3'):
        path = home / '.config/ai-local/recall' / name
        try:
            if path.exists():
                count += legacy_rows(home, path, approved, apply)
        except (OSError, ValueError, RuntimeError, TypeError, sqlite3.Error):
            skipped += 1
    if apply and not count and not skipped:
        return None
    return f"{count} legacy cache rows {'removed' if apply else 'matched'}, {skipped} indexes skipped"


def publish(home, repo, base):
    """Publish only generated blobs on the verified remote tip. Never stage the worktree."""
    require(git(repo, 'remote', 'get-url', '--all', 'origin') == REMOTE)
    require(git(repo, 'remote', 'get-url', '--push', '--all', 'origin') == REMOTE)
    require(git(repo, 'config', '--get', 'user.email') == EMAIL)
    require(git(repo, 'config', '--get', 'user.name') == git(repo, 'config', '--global', '--get', 'user.name'))
    key = device(home)
    prefix = 'devices/' + key + '/'
    files = {prefix + 'registered': b'1\n'}
    queue = state(home) / 'approved'
    receipts = {}
    if queue.exists():
        for p in sorted(private(queue, True).glob(key + '-*'))[:50]:
            data = private(p).read_bytes()
            digest = hashlib.sha256(data).hexdigest()
            require(p.name == key + '-' + digest and encode(json.loads(data)) == data)
            name = prefix + digest[:16] + '.json'
            require(name not in files)
            files[name] = data
            receipts[p] = data
    with tempfile.TemporaryDirectory(dir=state(home)) as tmp:
        index = Path(tmp) / 'index'
        git(repo, 'read-tree', base, index=index)
        additions = []
        for name, data in files.items():
            path = repo / name
            require(path.resolve() == path)
            blob = git(repo, 'hash-object', '-w', '--stdin', data=data)
            old = git(repo, 'ls-tree', base, '--', name)
            if old:
                require(old == f'100644 blob {blob}\t{name}')
                continue
            require(not path.exists() and not path.is_symlink())
            git(repo, 'update-index', '--add', '--cacheinfo', '100644', blob, name, index=index)
            additions.append('A\t' + name)
        if additions:
            staged = git(repo, 'diff', '--cached', '--no-renames', '--name-status', base, index=index)
            require(staged.splitlines() == sorted(additions))
            tree = git(repo, 'write-tree', index=index)
            commit = git(repo, 'commit-tree', tree, '-p', base, '-m', 'Sync approved device notebook')
            require(git(repo, 'rev-parse', 'HEAD') == base)
            git(repo, '-c', 'remote.origin.mirror=false', 'push', '--no-follow-tags', '--recurse-submodules=no',
                'origin', commit + ':refs/heads/main')
            git(repo, 'merge', '--ff-only', commit)
            require(git(repo, 'rev-parse', 'HEAD') == commit)
            base = commit
    # A lost push response leaves the queue intact. A retry compares exact remote blobs.
    for path, data in receipts.items():
        if private(path).read_bytes() == data:
            path.unlink()
    return base, len(receipts)


def reconcile(home, mod, upload):
    repo = mod['checkout']
    head = mod.get('verifiedHead')
    require(head and re.fullmatch('[0-9a-f]{40}', head))
    require(git(repo, 'symbolic-ref', 'HEAD') == 'refs/heads/main' and git(repo, 'rev-parse', 'HEAD') == head)
    count = 0
    if upload:
        head, count = publish(home, repo, head)
    folder = state(home)
    require(folder.resolve() == folder)
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    with (private(folder, True) / 'verified').open('x') as f:
        f.write(head)
    return count


if __name__ == '__main__' and sys.argv[1:] == ['expire']:
    expire(Path.home().resolve())
