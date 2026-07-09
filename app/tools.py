import os 
from langchain.tools import tool 
from pathlib import Path
from app.schemas import FileInfo , ProjectSummary

@tool
def list_files(directory : str) -> list[FileInfo]:
    """
    Recursively list all files inside a directory 
    """
    directory_path = Path(directory)

    if not directory_path.exists():
        return []
    # return all the file in a list 
    files = []

    for file in directory_path.rglob("*"):
        try:
            relative_path = file.relative_to(directory_path)
        except ValueError:
            continue

        parts = relative_path.parts
        ignored_names = {
            "__pycache__",
            ".git",
            ".venv",
            "venv",
            "node_modules",
            ".pytest_cache",
        }
        if any(part in ignored_names for part in parts):
            continue

        if file.is_file():
            files.append(
                FileInfo(
                    name=file.name,
                    path=str(relative_path),
                    extension=file.suffix,
                    size=file.stat().st_size, 
                    is_python=file.suffix == ".py",    
                )
            )
    return [file.model_dump() for file in files]
   

    
@tool
def read_file(path : str) -> str: # path of the file 
    """
    Read and returns the contents of a file.
     """
    file_path = Path(path)
    if not file_path.exists():
        return f"Error '{path}' does not exits  "

    if not file_path.is_file():
        return f"Error '{path}' is not a file"
    
    return file_path.read_text(encoding="utf-8")

@tool 
def analyze_project(directory : str ) -> dict:
    """
    Analyze a project directory and return useful metadata to get the idea of the project 

    This tool is called once at the beginning of the review process
    """

    directory_path = Path(directory) # convert to path

    if not directory_path.exists():
        return {
            "error" : "Directory does not exists"
        }

    if not directory_path.is_dir():
        return {
            "error" : "Path is not a directory"
        }

    total_files = 0
    python_files = 0 
    markdown_files = 0 
    directories = [] 

    has_readme = False 
    has_requirements = False 
    has_pyproject = False 
    has_dockerfile = False 

    for item in directory_path.rglob("*"):
        try:
            relative_path = item.relative_to(directory_path)
        except ValueError:
            continue

        parts = relative_path.parts
        ignored_names = {
            "__pycache__",
            ".git",
            ".venv",
            "venv",
            "node_modules",
            ".pytest_cache",
        }
        if any(part in ignored_names for part in parts):
            continue

        if item.is_dir():
            directories.append(str(relative_path))
        elif item.is_file():
            total_files += 1

            if item.suffix == ".py":
                python_files += 1
            elif item.suffix == ".md":
                markdown_files += 1

            filename = item.name.lower()
            if filename == "readme.md":
                has_readme = True
            elif filename == "requirements.txt":
                has_requirements = True
            elif filename == "pyproject.toml":
                has_pyproject = True
            elif filename == "dockerfile":
                has_dockerfile = True

    summary = ProjectSummary(
        total_files=total_files,
        python_files=python_files,
        markdown_files=markdown_files,
        directories=sorted(directories),
        has_readme=has_readme,
        has_requirements=has_requirements,
        has_pyproject=has_pyproject,
        has_dockerfile=has_dockerfile,
    )

    return summary.model_dump()

    
    
    

    #

