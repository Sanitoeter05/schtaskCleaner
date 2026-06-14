import  {exec} from "child_process"
export default class schtasks {
    public static getTasks(){
        const {stdout, stderr} =exec("schtasks /query /FO Table"); 
        if(!stderr){
            throw new Error ("cannot execute command!")
        };
        return stdout
    }
};