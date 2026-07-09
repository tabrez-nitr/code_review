from pathlib import Path 
from app.schemas import PackageManagerInfo 

class PackageManagerDetector:

    # store all the packages in a dict so that we know which package it is  
    PACKAGE_FILES = {
        "requirements.txt": "pip",
        "pyproject.toml": "poetry",
        "poetry.lock": "poetry",
        "uv.lock": "uv",
        "Pipfile": "pipenv",
        "package-lock.json": "npm",
        "pnpm-lock.yaml": "pnpm",
        "yarn.lock": "yarn",
        "bun.lockb": "bun",
    }

    

    def detect(self, root : Path)-> str | None:
        # we will check if that file name exists 
        # in root dircetory if it is present we got our package manager 

        detected_packages = [] 

       

        for filename , package_manager in self.PACKAGE_FILES.items():

            if (root/filename).exists():

                 detected_packages.append(package_manager)
                # return the package manager 

        # if no package is decteed 
        if not detected_packages:
            return None 

        # return the first as primary and return all the packages 

        info = PackageManagerInfo(
            primary = detected_packages[0],
            detected_packages = detected_packages,
        )
        
        return info.model_dump()