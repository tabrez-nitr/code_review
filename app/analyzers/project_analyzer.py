from pathlib import Path 

from app.schemas import ProjectInfo 
from app.detectors.language_detector import LanguageDetector

class ProjectAnalyzer:

    def __init__(self , project_path : str):
        # runs as soon as obj is created 
        # takes preoject directory path 
        self.root = Path(project_path)
        # convert the project path string into a Path object 
        self.language_detector = LanguageDetector()
        # added language detector obj  in project Analyzer 
        # we can use it later to detect language of the project 

    def analyze(self)->ProejctInfo:
        # this funtion will be availabel to the obj
        # analyze the project and return collected metadata 
        info = ProjectInfo(
            root = str(self.root),
            language = self.language_detector.detect(self.root), 
            # get the language by calling the object and the funtion 
            # Ask the LanguageDetector object to detect the project's primary language.
        ) 
        return info
