import os 
from langchain.tools import tool 
from pathlib import Path
from app.schemas import FileInfo , ProjectSummary
import json

@tool
def list_files(directory : str) -> list[FileInfo]:
    """
    Recursively list all files inside a directory 

    Send Full Directory Path, Not the relative path of a file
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
def read_multiple_files(paths : list[str]) -> dict[str , str]: # path of the file 
    """
     Read and returns the contents of multiple files at once.
     call All the required file content at once 
     """

    # contents = {} store the contents of diffrent file 
    contents = {}
    
    for path in paths: # loop through all the paths
    
        file_path = Path(path)
        if not file_path.exists(): # the path doesn't exists or not availabel 
            # return f"Error '{path}' does not exits  "
            contents[path] = "This Path does not exits"
            continue

        if not file_path.is_file(): # if the path does exists' 
        # return f"Error '{path}' is not a file"
            contents[path] = "This path is not a file"
            continue

        # path can be to read or can be image so we need to add try 
        try:
           contents[path] = file_path.read_text(encoding="utf-8")
        except Exception as e : 
            contents[path] = str(e)
        
    

    
    return contents
