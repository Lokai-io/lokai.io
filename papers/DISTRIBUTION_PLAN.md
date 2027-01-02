# Distribution And Pull Strategy

## Status (2026-12-26)

This is the current public distribution contract for Lokai's source stack,
compiled runtimes, and optional MLF model packs. Availability is derived from
the published catalogs and manifests rather than from model files found on a
developer machine.

## Channels

- **GitHub** hosts the published Apache-2.0 engine source at
  `Lokai-io/lokai-engine`, including SDK/ABI contracts and extension examples.
  The complete workspace app and target-specific compiled releases are separate
  deliverables; the source ZIP is not a working app installation.
- **Hugging Face** is the model-pack catalog and artifact channel.
- **Mirrors and peer-to-peer transport** may carry an already-approved public
  artifact, but they do not change its identity, terms, or trust status.

GitHub source releases do not bundle model weights. Users choose optional model
packs after installation, and every installed artifact is checked against its
declared size, SHA-256, provenance, and upstream license.

## Complete Workspace App

An ordinary user should receive one complete, platform-specific bundle, not a
source folder and instructions to install dependencies. The platform-specific
offline bundlers assemble the reviewed workspace, compatible compiled runtime,
official embedded Python, locked core libraries, public knowledge and prebuilt
search indexes. Extract the whole folder and open its launcher. Local knowledge
does not require a model download or a configured private network.

The bundle's `App/Knowledge.json` records exact public knowledge files, counts,
hashes and prebuilt indexes. It does not contain anyone's conversations or
private project index. User-added material extends the local library under its
own source terms; it is not an automatic upload to a shared service.

Models are selected separately because their sizes, hardware requirements and
licenses differ. Networking and linking devices are optional setup paths, not
prerequisites for standalone use. A browser workspace bundle is separate from
the held native Windows executable and from the on-device Android app.

The [download page](https://lokai.io/#download) lists the published complete apps,
their versions, included execution backends and signed checksums. Its
[Windows](https://lokai.io/downloads/windows-release.json),
[Linux](https://lokai.io/downloads/linux-release.json) and
[standalone Android](https://lokai.io/downloads/android-update.json) records
describe individual downloads. The [Android app inside the offline kit](https://lokai.io/downloads/android-release.json)
can be older. Check the linked release notes for your device.

The Windows browser-workspace bundle includes the Qwen3 4B Q8 CPU route. The
Linux CPU/CUDA bundle also includes the Qwen4 CUDA image companion. The standalone
Android app runs its own local model and voice tools; it is not just a browser
link to a server. Models do not gain permission to approve their own actions.
Engine measurements describe their named hardware, representation and execution
recipe, not a promise of the same speed on every device.

Delivery checks exercise the installed features and fresh-launch continuity.
Reuse evidence for exact unchanged components rather than repeating model
downloads and inference campaigns for documentation or unrelated changes.
Source-model context limits, tested engineering recipes and the packaged default
are different facts; use the installed context receipt and release notes. Do not
advertise a source archive as an app or an unshipped recipe as the default.

### Updating Without Downloading Models Again

If your menu has **App updates**, choose **Check for updates**. This checks
the version list at lokai.io for the computer running the workspace, not the
phone or laptop you happen to be using. Open the release notes on GitHub to
see what changed before deciding whether to download. Daily checks are off
unless you enable them in that browser. They run while the workspace is open
and visible. No update is installed in the background.

If you do not see this option, use [Downloads](https://lokai.io/#download)
and select your platform. Older apps do not automatically gain this feature.
Refreshing a browser after the host changes its interface is not an app upgrade.

1. In the old app, open **Local models**. For each model, choose **Save model
   location** or **Where are my files? > Remember for future installs**.
2. Keep that folder. Extract the complete new app into a different folder.
   Do not overwrite the old one. Saving a model location does not move your
   chats, projects or settings into a new installation.
3. Under the same computer account, open **Local models** in the new app.
   Choose **Use saved model** for a matching pack, or **Use existing files**
   if available. Lokai checks the files and asks before using them. Try a
   question before switching over. Keep the original files while in use.

On Android, use the phone download on [Downloads](https://lokai.io/#download).
If you have **Settings & details > App updates**, it opens that page in your
browser after confirmation. Choose **Update**, never uninstall to force an
upgrade.

### What To Install On Each Device

You do not need a complete copy on every machine just to use the workspace.
Install it on a supported host, then open that host's workspace in the other
device's browser. Sign in with that deployment's credentials. The host runs the
models and tools; opening its page does not turn the visiting phone or laptop
into a compute worker or give it access to all of that device's files.

Running a model on a second device is different. That device needs a compatible
local app or worker runtime, its model files, and authorized enrollment if it
will join a fabric. One deployment can use different processors and operating
systems. Do not copy Windows native libraries onto Linux or Android, or copy a
used installation containing another person's keys and conversations.

Windows, Linux and Android have published complete-app downloads. Each operating
system needs its own compatible package, not a collection of manually assembled
dependencies. Browser access to another host's workspace remains distinct from
standalone local inference. If an installer retrieves additional payloads, that
is automatic work behind the same setup flow, with version and integrity checks;
it is not a requirement for users to assemble the system across hosting sites.

The Linux CPU/CUDA app includes its interpreter, core dependencies,
NVIDIA user-space libraries and automatic local compiler-header setup. It still
needs the machine's NVIDIA driver. Its Qwen4 matrix-kernel provider requires
glibc 2.38 or newer and libstdc++ exporting GLIBCXX_3.4.31; the engine wheel's
manylinux 2.34 tag alone does not describe the complete CUDA dependency set.
This compiled configuration was tested on Ubuntu 24.04.4 LTS with glibc 2.39. These
requirements describe the named CUDA configuration, not a limit on other backends
or on rebuilding the open engine for an older Linux distribution.

Private networking is optional. WireGuard can connect approved devices across
networks, but installing a tunnel is not itself permission to run tools or read
files. Lokai includes network bootstrap and per-device packaging machinery;
automatic install-and-enroll from one host is not yet a qualified public flow.
The goal remains one understandable linking process, not a requirement that
ordinary users manually assemble dependencies or administer worker bundles.

`App/Fabric.json` identifies the included work controller, continuity, workflows,
projects, browser connection, web research, local learning, device and storage
components. Its file hashes are checked against the same export as the runtime
and local knowledge. Missing a required fabric component fails app assembly.
Connecting a browser, another device or a storage share remains a setup choice,
not another base application the user must assemble.

## Choosing a model

The source registry lists these optional packs from
`Lokai-Sovereign/lokai-mlf-catalog`. Download size is in decimal GB, not
the memory needed to run a model. Allow extra space for the installed files.
This list describes this build, not live availability or a release announcement.

| Model | Runtime ID | Download |
| --- | --- | ---: |
| Qwen3 4B Instruct 2507 Q8 | `qwen3_4b_instruct_2507_q8` | 4.30 GB |
| Prism Bonsai 27B Q1_0 G128 | `prism_bonsai_27b_q1_0_g128` | 3.83 GB |
| Qwen3.6 27B Dense Q4_K | `qwen3_6_27b_q4_k_pure` | 15.18 GB |
| Qwen3.8 27B Dense Q4_K | `qwen3_8_27b_q4_k_pure` | 15.18 GB |
| Qwen4 35B A3B mixed Q4 | `qwen4_35b_a3b_native_q4_source_v1` | 64.60 GB |

**Which processor will run it?** A model name alone cannot tell you.
For example, the bundled Qwen3 4B Q8 profile uses the CPU. The reviewed product route can
be selected through Auto without candidate opt-in; proposed actions still pass
through the controller's authority and verification checks. Separate GPU
experiments with Qwen3 4B do not turn this download into a supported GPU route.

For other packs, check the device requirements and the route offered by
your installed version. The source registry controls downloads. The launch
support matrix describes tested combinations. The runtime still checks the
actual device, files and permitted work. A disabled source or private test
pack is not an install option.

## MLF Pack Contract

Public model artifacts are Lokai MLF runtime-pack archives, not standalone
Transformers, GGUF, safetensors, PyTorch, or llama.cpp releases. A pack manifest
binds:

- runtime/model identity and architecture;
- archive path, exact byte size, and SHA-256;
- upstream repository, pinned revision, and license evidence;
- a sanitized contents manifest;
- release channel, access mode, and installer eligibility.

MLF does not replace an upstream license. Catalog presence alone is not proof
that a model is installable, qualified on a device, or approved for a default
route.

### Weights Do Not Have To Wait For Runtime Support

The model library may host a complete, provenance-checked MLF pack even when
execution is slow or its architecture/backend is not implemented yet. This lets
contributors start from indexed weights instead of repeating the download and
conversion. Keep one identified pack for each useful source or compression
recipe, not every duplicate benchmark copy.

Each model card must distinguish downloadable weights, implemented backends,
and measured work/context. An unsupported pack is a public candidate with
installation disabled and an explicit support gap; it is still available for
manual download and development. It does not enter automatic model selection
or inherit another representation's performance. Runtime qualification changes
its execution status, not whether useful, redistributable weights can be shared.

## Publication Boundary

Public channels contain only reviewed product source, interfaces, documentation,
catalog metadata, manifests, and approved artifacts. Credentials, private user
or deployment data, internal authoring state, local run evidence, unreleased
artifacts, and third-party payloads without redistribution rights do not enter a
public release.

This boundary is enforced by explicit export manifests, source scans, archive
path validation, provenance checks, exact artifact identity, and anonymous-read
verification. Users and contributors can verify a release from its declared
contents, contracts, provenance, and receipts.

## Install And Update Flow

1. Lokai reads the public catalog and source registry.
2. Hardware awareness filters incompatible choices without hiding advanced
   options from an informed user.
3. The user reviews model size, intended use, source, and license terms.
4. The installer downloads resumably and reports progress.
5. Size and SHA-256 are verified before extraction.
6. Unsafe archive paths or unexpected contents fail closed.
7. The modular pack and runtime binding are validated before activation.
8. Installation and activation produce bounded receipts.

Public packs require no Hugging Face account or access token. Maintainer publish
credentials remain separate from ordinary read/download credentials.

## Release Gates

A source or model release is promoted only when all applicable gates pass:

- final license and provenance review;
- clean export from the explicit allowlist;
- secret, credential, local-path, and private-data scans;
- archive and manifest identity validation;
- clean installation on the declared target;
- useful model behavior and runtime correctness;
- hardware fallback and unsupported-path truthfulness;
- anonymous retrieval for public artifacts;
- one-click product, UI, recovery, and uninstall/reinstall smoke tests.

Private qualification success does not silently promote a public catalog row.
Public visibility, installer eligibility, and default routing remain separate,
receipt-backed decisions.

## Contributor Distribution

External model, backend, plugin, adapter, or capability work enters as an
untrusted candidate. Contributors receive stable schemas, SDK/ABI contracts,
local workbenches, benchmarks, and receipt formats. Promotion requires
provenance, declared hardware/model scope, independent validation, and explicit
maintainer authority. Opt-in community sharing may use an alias or anonymous
submission transport; a GitHub account is not required by the Lokai contribution
contract.
