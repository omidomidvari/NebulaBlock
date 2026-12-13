# NebulaBlock

NebulaBlock is a no-install, visual program builder for the [NebulaVM](https://github.com/omidomidvari/nebulavm) 8-bit virtual machine. Choose blocks from the library, arrange them in order, and see the generated assembly and machine bytes update as you build.

## Run it

From this directory, start a local web server:

```sh
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). Projects are saved in your browser's local storage.

## Publish on GitHub Pages

The workflow in `.github/workflows/pages.yml` publishes the static site whenever a commit reaches `main`, or when manually started from the Actions tab. In the repository's **Settings → Pages**, choose **GitHub Actions** as the build and deployment source. After the first successful deployment, GitHub Pages will show the public site URL in the workflow run and Pages settings.

## Build and run a program

- Click a library instruction to add it to the workspace.
- Change number or memory-address inputs, choose jump destinations, or drag blocks to reorder them.
- Switch between the assembly listing and compiled bytes.
- Select **Run program** to execute up to 1,000 cycles and inspect registers and memory address 240.

The builder targets NebulaVM's current 24-opcode map and 256-byte memory. The upstream `nebulalaassembeler.js` currently has an older, incomplete opcode map, so NebulaBlock compiles bytecode itself rather than using that assembler. Generated assembly is a readable listing; use the displayed bytecode when flashing a program into the VM.
