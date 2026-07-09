import inspect 
from langchain_core.messages import (
    HumanMessage,
    SystemMessage,
    ToolMessage,
)


class MiniTool:


    def __init__(self,func):
        self.name = func.__name__
        self.function = func
        self.description = inspect.getdoc(func)
        self.arguments = inspect.signature(func)
   
    def invoke(self, argumnets : dict ):
        # call the function 
        return self.function(**argumnets)

   
    def __call__(self,*args , **kwargs):

        return self.function(*args , **kwargs )
        # returning the object and you can use it function obj.call()



TOOLS = {} # registry to maintain functions object

def tool(func):
    tool_obj = MiniTool(func) # create tool 
    TOOLS[tool_obj.name] = tool_obj # register tool 
    return tool_obj


# mini agent 

class MiniAgent:

    def __init__(self  
    , model 
    , tools
    , system_prompt 
    ,max_iterations = 10
    ):
        self.model = model # set the model 

        self.tools = {
            tool.name : tool
            for tool in tools
        }# create dict of tools
        self.system_prompt = system_prompt
        self.max_iterations = max_iterations 



    def invoke(self , user_input):
        # create fresh conversation 
        messages = [
            SystemMessage(content = self.system_prompt),
            HumanMessage(content = user_input)
        ]
        
        # first model call 
        response = self.model.invoke(messages)
        messages.append(response)



        # if the model doesn't need tool call 
        # return immedately 
        if not response.tool_calls:
            return response 
        
        # try to execute one tool call 
        tool_call = response.tool_calls[0] # get the tool

        tool = self.tools[tool_call["name"]] # get the tool from dict 

        result = tool.invoke(tool_call["args"])

        # append the tool result and return 
        messages.append(
            ToolMessage(
                content = result,
                tool_call_id = tool_call["id"]
            )
        )
        # second model call 
        final_response = self.model.invoke(messages)

        return final_response 


class MiniAIMessage :

    def __inti__(
        self,
        content="",
        tool_calls=None
    ):
     self.content = content # current obj 
     
     self.tool_calls = tool_calls or []
    #  this are set int the object and can be used later by the user direclty  


class MiniModel:

    def __inti__(self,llm):
        self.llm = llm #set the llm model

    def invoke(self,messages):

        response = self.llm.invoke(messages) # call the llm model
         
        # call MiniAIMessage to create correct struture 
        return MiniAIMessage(
            content = response.content,
            tool_calls = response.tool_calls
        )



        