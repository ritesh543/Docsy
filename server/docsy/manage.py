import argparse
from getpass import getpass

from .app import Credentials
from .config import Settings
from .store import Store, StoreError


def main() -> None:
    parser = argparse.ArgumentParser(description="Manage the Docsy database.")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("migrate")
    create = commands.add_parser("create-admin")
    create.add_argument("email")
    args = parser.parse_args()
    store = Store(Settings.environment().database)
    store.migrate()
    if args.command == "create-admin":
        password = getpass("Admin password (16 characters minimum): ")
        confirmation = getpass("Confirm password: ")
        if password != confirmation or not 16 <= len(password) <= 128:
            parser.exit(2, "Enter matching passwords of 16 to 128 characters.\n")
        account = Credentials(email=args.email, password=password)
        try:
            store.create(account.email, account.password, "admin")
        except StoreError as error:
            parser.exit(2, error.detail + "\n")
        print("Admin account created.")


if __name__ == "__main__":
    main()
