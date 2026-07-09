from pydantic import BaseModel

class FileInfo(BaseModel):
    name : str 
    path : str 
    extension : str 
    size : int 
    is_python : bool

class ProjectSummary(BaseModel):
    total_files : int
    python_files : int
    markdown_files : int 
    directories : list[str]
    has_readme : bool
    has_requirements : bool
    has_pyproject : bool
    has_dockerfile : bool


class ProjectInfo(BaseModel):

    root : str  # root directory of the project 

    language : str | None = None # project language 

    package_manager : str | None = None # package manager 

    python_files : int = 0

    directories : list[str] = []

    important_files : list[str] = []
    

    