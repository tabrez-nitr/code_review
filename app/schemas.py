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

    primary_language : str | None = None # project language 

    # detected_languages : dict[str , int] = {} # { 'python' : 10 }

    package_manager : dict | None = None # package manager 

    # important_files : list[str] = []

    framework : str | None = None 

    # total_files : int = 0 

    entry_points : dict | None = None
    # files where the execution starts


class PackageManagerInfo(BaseModel):
    primary : str | None = None 
    detected_packages : list[str] = []

class EntryPointInfo(BaseModel):
    primary : str | None 
    detected : list[str]




    