from pathlib import Path 
import tempfile 
import subprocess


class GitHubService:

    def clone(self , repo_url: str) -> Path :
        """
        Clone Github Repo to Temp Directory 
        """

        temp_dir = Path(tempfile.mkdtemp())

        try: # cloninf can produce errors so we use try except block 
            subprocess.run(
                [
                    "git",
                    "clone",
                    "--depth",
                    "1",
                    repo_url,
                    str(temp_dir) # clone in temp directory
                ],
                check=True # checks if the process is not completed dut to some errors 
            )
        except subprocess.CalledProcessError as e :
            raise ValueError(f"Failed to clone repo: {e}")

        return temp_dir