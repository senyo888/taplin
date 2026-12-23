"""Generate one local Taplin display rule. No token, network or saved inputs."""
from argparse import ArgumentParser
from getpass import getpass
from hashlib import sha256
from uuid import UUID
import json
import re
import sys
import unicodedata

PETS = ("bubble", "ember", "sprout", "floaty")


def assistant_tag(pipeline, engine, name):
    for item in (pipeline, engine, name):
        if (not isinstance(item, str) or not item or item.strip() != item
                or len(item.encode("utf-16-le")) > 256
                or any(unicodedata.category(c) in ("Cc", "Cf") for c in item)):
            raise ValueError("Expected an exact pipeline ID, engine and display name.")
    if pipeline in ("preferred", "last_used") or not re.fullmatch(r"homeassistant|conversation\.[a-z0-9_]+", engine):
        raise ValueError("Use a configured text assistant.")
    record = json.dumps([pipeline, engine, name], ensure_ascii=False, separators=(",", ":"))
    return sha256(("tapling:assistant:v1:" + record).encode()).hexdigest()


def rule(path, account, pet, all_assistants=False, *, assistants=()):
    if not re.fullmatch(r"/[A-Za-z0-9_-]+/[A-Za-z0-9_-]+", path):
        raise ValueError("Use an exact /dashboard/view path.")
    try:
        user = UUID(hex=account) if isinstance(account, str) else None
    except ValueError:
        user = None
    if user is None or user.hex != account:
        raise ValueError("Expected a 32-character lowercase Home Assistant user ID.")
    if pet not in PETS:
        raise ValueError("Use a catalogue pet.")
    # Match residentTag in overlay.js. Only the canonical UUID goes into this
    # per-view display label. The hidden prompt is not a password prompt.
    tag = sha256(f"tapling:v1:{path}:{user.hex}".encode("ascii")).hexdigest()
    suffix = ":all" if all_assistants else ""
    if assistants:
        if (all_assistants or len(assistants) > 16 or len(set(assistants)) != len(assistants)
                or not all(re.fullmatch(r"[a-f0-9]{64}", item) for item in assistants)):
            raise ValueError("Choose up to 16 distinct assistants or use --all-assistants separately.")
        suffix = ":only-" + ".".join(assistants)
    return f"{path}:{tag}:{pet}{suffix}"


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("path", help="/dashboard/view")
    parser.add_argument("pet", choices=PETS)
    options = parser.add_mutually_exclusive_group()
    options.add_argument("--all-assistants", action="store_true",
                         help="Also offer other configured agents with the normal consent prompt")
    options.add_argument("--assistant", action="count", default=0,
                         help="Prompt for one exact assistant. Repeat for each permitted entry.")
    args = parser.parse_args()
    if not sys.stdin.isatty():
        parser.error("Run interactively so the user ID stays out of shell history.")
    try:
        if args.assistant > 16:
            parser.error("Choose at most 16 assistants.")
        account = getpass("Home Assistant user ID (hidden): ")
        tags = [assistant_tag(getpass(f"Assistant {index + 1} pipeline ID: "),
                              getpass("Conversation engine: "), getpass("Display name: "))
                for index in range(args.assistant)]
        print(rule(args.path, account, args.pet, args.all_assistants, assistants=tags))
    except ValueError as error:
        parser.error(str(error))
