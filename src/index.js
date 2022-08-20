import inquirer from "inquirer";
import fs from "fs";
import { CSVParser } from "./libs/csv.js";
import { ModuleRunner } from "./libs/module_runner.js";
import { CustomEventEmitter as EventEmitter } from "./libs/events.js";
import auth from './utils/auth';

ModuleRunner.init();
EventEmitter.on("task_stopped", () => {startMenu()});

let csv = new CSVParser();
let modules;

async function main(){
    await title();
    const authUser = await auth();


    await init();
}

const init = async () => {
    modules = JSON.parse(fs.readFileSync("./modules.json"));
    startMenu();
}

async function title(){

}

const startMenu = () => {
    global.prompt = inquirer.prompt([
        {
            type:"list",
            name:"module",
            message:"Choose a module to run: ",
            choices: modules.map((item, index) => {
                return item.name
            })
        },
        {
            type:"list",
            name:"run_mode",
            message:"Choose a running method: ",
            choices: [
                {
                    name:"Pre-Saved Tasks",
                    value:"presaved"
                },
                {
                    name:"Quick Task",
                    value:"quicktask"
                }
            ],
            default:"quicktask"
        }
    ]).then((answers) => {
        modules.map((item) => {
            //this is for quicks task not presave tasks 

            if (item.name == answers.module) {
                if (answers.run_mode == "quicktask") {
                    inquirer.prompt(item.task_input).then(async (answers) => {
                        console.log("here on answers")
                        console.log(answers);
                        //let instance = await ModuleRunner.instantiate(item.path, answers);
                        //instance.startQuickTask();
                    });
                }
                else if (answers.run_mode == "presaved") {
                      //this is for pre saved tasks 

                    csv.read(item.config).then(async (presaved_tasks) => {
                        for (var i=0;i<presaved_tasks.length;i++) {
                            let keys = Object.keys(presaved_tasks[i]);
                            let answers = {};
                            for (var key in item.config_map) {
                                answers[item.config_map[key]] = presaved_tasks[i][keys[key]];
                            }
                            let instance = await ModuleRunner.instantiate(item.path, answers);
                            console.log(instance);
                            //console.log(instance);
                            //instance.startQuickTask();
                        }
                    });
                    
                }
                return item;
            }
        });
    });
}

main();
