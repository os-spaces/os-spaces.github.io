# os-spaces.github.io

One short command for the installers of os-spaces and DotNaos projects:

```sh
curl -fsSL https://os-spaces.github.io/install.sh | bash -s <repository> [ref]
curl -fsSL https://os-spaces.github.io/install.sh | bash -s DotNaos/<repository> [ref]
```

`install.sh` holds no project and no code of any tool. It only calls the
[GitHub CLI](https://cli.github.com): with your own sign-in it fetches the file
`get.sh` from the repository you name and runs it. A repository you may not
read cannot be installed, and what gets installed is decided by its `get.sh`
alone.

| Argument | Meaning |
| --- | --- |
| `<repository>` | A repository of `os-spaces`. Write `DotNaos/<repository>` for one of `DotNaos`. No other owner is accepted. |
| `[ref]` | A branch, tag or commit. Left out: the default branch. |
| `-- arguments` | Everything after `--` is passed to `get.sh` unchanged. |

`get.sh` receives `INSTALL_REPOSITORY` (owner/name), `INSTALL_REF` (the ref
you asked for) and `INSTALL_COMMIT` (the commit it resolved to).

It stops with one clear line when `gh` is missing or not signed in, the
repository is not found or not readable, the ref does not exist or the
repository has no `get.sh`.

## Adding an installer

Put an executable Bash file `get.sh` in the root of the repository. It runs
on the person's machine with their rights, so it should say what it does,
install into the person's home, and be safe to run twice.

## Pages

A project may show a page of its own in a folder here. The folder is written
by a script of that project and is not edited here.

| Folder | Page | Written by |
| --- | --- | --- |
| `axiom/` | <https://os-spaces.github.io/axiom/>, the homepage of Axiom with its install command | `site/publish.sh` of `DotNaos/axiom` |

## License

AGPL-3.0-or-later, see [LICENSE](LICENSE).
