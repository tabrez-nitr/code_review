from tools import MiniTool,tool , TOOLS

@tool
def read_file(path : str):
    """
    Read File and return its content 
    """

    return "Hello"

# tool = MiniTool(read_file)

# print(type(read_file))

@tool
def add(a : int , b : int ):
    """
    add two numbers 
    """
    return a+b

# print(add)
# add(5,7)
print(TOOLS)