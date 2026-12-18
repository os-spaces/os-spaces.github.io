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

## Windows

```powershell
& ([scriptblock]::Create((irm https://os-spaces.github.io/install.ps1))) <repository> [ref] [arguments]
& ([scriptblock]::Create((irm https://os-spaces.github.io/install.ps1))) DotNaos/<repository> [ref] [arguments]
```

`install.ps1` does the same as `install.sh` without Bash and without the GitHub
CLI. It reads through the GitHub API with your own access, the first it finds:
`$env:GH_TOKEN`, `$env:GITHUB_TOKEN`, a signed-in GitHub CLI, or a token it asks
for without showing it. A read-only token (contents: read) is enough. It fetches
the file `get.ps1` of the repository and runs it in a new Windows PowerShell.
`get.ps1` receives the same variables as `get.sh`, and `GH_TOKEN` as well. Options
after the repository and ref (such as `-AutoUpload`) go to `get.ps1` unchanged.
The token is never written to disk or printed, and an error ends the command
without closing your terminal.

## Adding an installer

Put an executable Bash file `get.sh` in the root of the repository, and for
Windows a Windows PowerShell 5.1 file `get.ps1`. It runs
on the person's machine with their rights, so it should say what it does,
install into the person's home, and be safe to run twice.

## License

AGPL-3.0-or-later, see [LICENSE](LICENSE).
