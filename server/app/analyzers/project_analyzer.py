from pathlib import Path 

from app.schemas import ProjectInfo 
from app.detectors.language_detector import LanguageDetector
from app.detectors.framework_detector import FrameworkDetector
from app.detectors.entry_point_detector import EntryPointDetector
from app.detectors.package_detector import PackageManagerDetector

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
        self.package_manager_detector = PackageManagerDetector()

    def analyze(self)->ProjectInfo:
        # this funtion will be availabel to the obj
        # analyze the project and return collected metadata 

        root = str(self.root)
        print("Root : " , root , end="\n")
        primary_language = self.language_detector.detect(self.root)
        print("Primary Language : " , primary_language , end="\n")
        # get the language by calling the object and the funtion 
        # Ask the LanguageDetector object to detect the project's primary language.
        framework = self.framework_detector.detect(self.root)
        print("Framework : " , framework , end="\n")
        #Ask the FrameWork Detector object to detect the project's framework 
        package_manager = self.package_manager_detector.detect(self.root)
        print("Package Manager : " , package_manager , end="\n")
        #Ask the package manager detector object to detect the project's package manager 
        entry_points = self.entry_point_detector.detect(self.root ,primary_language)
        print("Entry Points : " , entry_points , end="\n")
        #Ask the entry point detector object to detect the project's entry points 

        info = ProjectInfo(
            root = root,
            primary_language = primary_language, 
            # get the language by calling the object and the funtion 
            # Ask the LanguageDetector object to detect the project's primary language.
            framework = framework,
            #Ask the FrameWork Detector object to detect the project's framework 
            package_manager = package_manager,
            #Ask the package manager detector object to detect the project's package manager 
            entry_points = entry_points,
            #Ask the entry point detector object to detect the project's entry points 
        ) 
        print("Project Metadata :" , info , end="\n")
        return info.model_dump_json(indent=2)
