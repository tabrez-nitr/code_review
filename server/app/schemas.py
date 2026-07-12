from pydantic import BaseModel , Field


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



# strutured output schema for model 
class ReviewIssue(BaseModel):
    title : str = Field(description = "A concise title for the issue")
    description : str = Field(description = "A clear explanation of the issue")
    severity : str = Field(description = "The severity of the issue (Low , Medium , High , Critical)")
    file : str | None = Field(description = "The file where the issue is located")
    suggestion : str = Field(description = "A suggestion on how to fix the issue")



class CodeReview(BaseModel):
    summary : str = Field(description = "an overview of the project codebase in points")
    score : int = Field(description = "a score out of 10 ")
    issues : list[ReviewIssue]



# validates user sending path 
class ClientRequestRepo(BaseModel):
    path : str

    




    