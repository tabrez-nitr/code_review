from pathlib import Path 
from app.schemas import EntryPointInfo

# common entry points 
# main.py
# app.py
# server.py
# run.py
# django has manage.py

class EntryPointDetector:
   
   ENTRY_POINTS = {
        "Python": [
            "main.py",
            "app.py",
            "run.py",
            "manage.py",
            "server.py",
        ],

        "JavaScript": [
            "index.js",
            "server.js",
            "app.js",
            "main.js",
        ],

        "TypeScript": [
            "index.ts",
            "server.ts",
            "app.ts",
            "main.ts",
        ],
   }

   def detect( self, root : Path, language : str | None   ) -> dict | None :
     
    if language is None :
        return None
    # if no language is detected than we can't find entry point 
     
    candidates = self.ENTRY_POINTS.get(language , [])
    #    get the list of entry points of the given language 
    # candidates = ["main.py" , "index.py" , "app.py"]

    detected = []

    for filename in candidates :
       # take one file at a time and then check if it is there in the directory 
       matches = list(root.rglob(filename))
    #    recurs that filname in all folder and subfolder and get its path in a list 
    # matches = [  project/main.py,
    # project/backend/main.py]
        #  now remove the root from those folder 
       for match in matches : 
            detected.append(
                str(match.relative_to(root))
            )
         #detected =
            #     [
            #      "main.py",
            #   "backend/main.py"
            #    ]
        

    if not detected :
        return None 
    
    info = EntryPointInfo(
        primary = detected[0],
        detected = detected,

    )
    return info.model_dump()
        
        

        

