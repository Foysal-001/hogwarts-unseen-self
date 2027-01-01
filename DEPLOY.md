# Publish Hogwarts with GitHub and Vercel

## 1. Extract and check the site

On Windows, right-click the ZIP and choose **Extract All**. Open the extracted folder. The correct project root contains `index.html`, `src`, `styles` and `assets` together. These four items are the website. Keep all the subfolders and filenames intact.

The other files contain documentation, previews, checks and local launch tools. You can keep them in the repository. Double-click `start-windows.bat` if Python 3 is installed for a local preview. GitHub and Vercel require no Python installation for this project.

## 2. Put the project on GitHub

1. Sign in at [github.com/new](https://github.com/new). Use a name such as `hogwarts-unseen-self`. Choose visibility. Pick **Private** if you want to keep the source private. A private repository does not by itself make a published website private.
2. Create the repository. The project already has a README, so leave the option to generate one off.
3. On an empty repository, choose **uploading an existing file**. On an existing repository, choose **Add file → Upload files**. When replacing an existing project, use a separate branch so you can review the changes before merging.
4. Open the extracted folder in File Explorer. Select its contents and drag the files and folders into GitHub's upload area. Upload the contents directly, without the ZIP or its wrapper folder. Browser uploads can skip hidden files. The two dotfiles in this package are optional for Vercel.
5. Wait for the uploads to finish. Enter a commit message such as `Add Hogwarts poster studio` and click **Commit changes**. For a new repository, use the main branch.
6. On the repository landing page, confirm that index.html is beside src, styles and assets. Open assets/wallpapers and verify that the four PNGs are there.

## 3. Connect Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub. Choose the account or team where you want the project.
2. In the Git repository import list, find your repository and choose **Import**. If it is missing, configure the GitHub connection and grant the Vercel app access to this repository.
3. Use these settings.

| Setting | Value |
| --- | --- |
| Framework preset | Other |
| Root directory | Leave at the repository root, shown as ./ |
| Build command | Enable Override and leave the field empty |
| Output directory | Leave Override off. This project serves the root directly. |
| Install command | Leave at the default |
| Environment variables | None |

4. Click **Deploy**. Open the generated domain when deployment finishes. GitHub Pages is optional and can stay off.
5. On your phone, try the admission PDF, house wallpaper, personal photo, text placement and PNG download.

## 4. Change one thing later

For a code change, open the relevant file on GitHub and use the pencil icon. For a new wallpaper, open assets/wallpapers, upload the replacement using exactly the same lowercase filename, then commit. Vercel normally deploys pushes to the production branch automatically. For a safer preview, use a new branch and open a pull request, then check its preview deployment before merging.

- **404 on the home page** — Check the root directory. If you uploaded a wrapper folder, set Vercel's root directory to the folder containing index.html and redeploy.
- **Blank screen or missing images** — Check that the complete src, styles and assets trees exist and match filename capitalization. Keep module imports and artwork paths relative.
- **Build errors** — Check the framework preset and clear the Build Command override. This project has no npm build or dist directory.
- **Old version still showing** — Check the commit on the latest production deployment and refresh the browser. A preview deployment only updates the production URL after promotion or merge.
- **Local opening message** — Use the local launcher or a web server. Browsers restrict modules loaded from disk.

## Official guides

- [Upload files to a repository](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)
- [Connect a Git repository to Vercel](https://vercel.com/docs/git)
- [Vercel build settings and static sites](https://vercel.com/docs/builds/configure-a-build)
