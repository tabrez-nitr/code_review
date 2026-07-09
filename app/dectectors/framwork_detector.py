from pathlib import Path

class FrameworkDetector:

    FRAMEWORKS = {
        "fastapi" : "FastAPI",
        "django" : "Django",
        "flask" : "Flask",
        "streamlit" : "Streamlit"
    }
    # store all possible frameworks 

    def detect(self , root : Path) -> str | None:

        # check for requiremts file 
        requirments = root / "requirments.txt"

        # is it present 
        if requirments.exists():
            # read the content of that file 
            content = requirments.read_text().lower()

            for package , framework in self.FRAMEWORKS.items():
                # loop the dictonary and check if any framework is present in requirments 
                if package in content:
                    return framework
                    # return the framework no need to check any further 

        
        # check for pyproject.toml file 
        pyproject = root/"pyproject.toml"

        if pyproject.exists():
            content = pyproject.read_text().lower()
            # read content of that file in lower case 
            for package , framework in self.FRAMEWORKS.items():

                if package in content:
                    return framework 
        
        # if we don't find anything we return None 
        return None 