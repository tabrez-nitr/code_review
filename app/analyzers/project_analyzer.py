from pathlib import Path 

from app.schemas import ProjectInfo 
from app.detectors.language_detector import LanguageDetector
from app.detectors.framework_detector import FrameworkDetector
from app.dectectors.entry_point_detector import EntryPointDetector
from app.dectectors.package_detector import PackageMangerDetector

class ProjectAnalyzer:

    def __init__(self , project_path : str):
        # runs as soon as obj is created 
        # takes preoject directory path 
        self.root = Path(project_path)
        # convert the project path string into a Path object 
        self.language_detector = LanguageDetector()
        # added language detector obj  in project Analyzer 
        # we can use it later to detect language of the project
        self.framework_detector = FrameworkDetector()
        #This will detect framework of the project 
        self.entry_point_detector = EntryPointDetector()
        #this will detect the entry points of the project 
        self.package_manager_detector = PackageMangerDetector()

    def analyze(self)->ProejctInfo:
        # this funtion will be availabel to the obj
        # analyze the project and return collected metadata 
        info = ProjectInfo(
            root = str(self.root),
            primary_language = self.language_detector.detect(self.root), 
            # get the language by calling the object and the funtion 
            # Ask the LanguageDetector object to detect the project's primary language.
            framework = self.framework_detector.detect(self.root),
            #Ask the FrameWork Detector object to detect the project's framework 
            package_manager = self.package_manager_detector.detect(self.root),
            #Ask the package manager detector object to detect the project's package manager 
            entry_points = self.entry_point_detector.detect(self.root , primary_language),
            #Ask the entry point detector object to detect the project's entry points 
        ) 
        
        return info
