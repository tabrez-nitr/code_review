from pathlib import Path 

class LanguageDetector:

    LANGUAGE_MAP = {
        ".py" :"python",
        ".js" : "javaScript",
        ".ts" : "TypeScript",
        ".java": "Java",
        ".go": "Go",
        ".rs": "Rust",
        ".cpp": "C++",
        ".c": "C",
        ".cs": "C#",
    }

    def detect_language(self, root: Path) -> str | None:

        language_count = {} # dict to keep track of the language and there number 
        # {
        #     "python" : 15,
        #     "javascript" : 10 
        # }

        for file in root.rglob("*"):

            if not file.is_file():
                continue
        
            extension = file.suffix.lower()
            # get the suffix like ".py"
            if extension in self.LANGUAGE_MAP:
                # check if this extension is present
                language = self.LANGUAGE_MAP[extension]
                # get the language name 
                language_count[language] = (
                    language_count.get(language,0)+1
                    # check if the language is present incrment it by 1 
                )
        
        # if no language count was found then return none 
        # there is no language present -> not a code directory 

        if not language_count:
            return None 
        
        return max(
            language_count,
            key = language_count.get
        ) # returns the max count language name 
   
