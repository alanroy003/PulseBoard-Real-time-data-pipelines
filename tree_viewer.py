import os

def print_tree(directory, exclude_dirs=None, indent=""):
    if exclude_dirs is None:
        exclude_dirs = {'venv', '.git', '__pycache__', 'node_modules', '.vscode'}

    # Get all items in the directory and filter them
    try:
        items = sorted([item for item in os.listdir(directory) if item not in exclude_dirs])
    except PermissionError:
        return

    for index, item in enumerate(items):
        path = os.path.join(directory, item)
        is_last = (index == len(items) - 1)
        
        # Branch characters
        connector = "└── " if is_last else "├── "
        
        print(f"{indent}{connector}{item}")

        # If it's a directory, recurse into it
        if os.path.isdir(path):
            # If this is the last item, the vertical line shouldn't continue
            extension = "    " if is_last else "│   "
            print_tree(path, exclude_dirs, indent + extension)

if __name__ == "__main__":
    # Get the current root folder name
    root_path = os.getcwd()
    print(f"\n{os.path.basename(root_path)}/")
    print_tree(root_path)