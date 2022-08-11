import Web3 from 'web3';
import ethers from 'ethers';
import axios from 'axios';
import HDWalletProvider from "@truffle/hdwallet-provider";
import fs from 'fs';
import chalk from "chalk";

let rawdata = fs.readFileSync("./presave/ethcontract.json");


export default class EthContract {
      constructor(data) {
        try {
            let input = JSON.parse(rawdata); //config file, u can make ur own

            this.CONTRACT_ADDRESS = input.contract_address;
            this.FUNCTION_NAME = input.function_name;
            this.PRIVATE_KEY = input.private_key;
            this.GAS_PRICE = input.gas_price;
            this.PRICE = input.price;
            this.VALID_DATA = true;
            console.log(chalk.green('Pulling the data...'))
        }
        catch(e) {
            console.log(chalk.red(this, e.message));
            this.VALID_DATA = false;
        }
    }

      async startQuickTask(){
        if (this.VALID_DATA) {
          try{
            this.mintwithfunctionname();
          } catch (e) {
              console.log(chalk.red(e));
          }
        }
      }

      async mintwithfunctionname () {
        try {
          function getContractAbi(contract) {
            return new Promise(resolve => {
              axios.get(`https://api-rinkeby.etherscan.io/api?module=contract&action=getabi&address=${contract}&apikey=8PYU2IVYBPRXZEYI28FPTK5CIE53K85SU6`)
              .then((response) => {
                resolve(response.data.result);
              });  
            });
          };
          
            const contract_address = this.CONTRACT_ADDRESS;

            await getContractAbi(contract_address).then(async (abi) => {
                let SmartContract = abi;
                SmartContract = JSON.parse(SmartContract)
          
                const pKey = this.PRIVATE_KEY;
          
                let provider = new HDWalletProvider(
                  [pKey],
                  'https://rinkeby.infura.io/v3/b38e1437734a404f9ff3d070d5ddad40',
                  0
                );
          
                const web3 = new Web3(provider);
                const address = new ethers.Wallet(pKey).address;
                const helloWorld = new web3.eth.Contract(SmartContract, contract_address);
          
                let gasPrice = parseInt(this.GAS_PRICE);
                let _apep = await Web3.utils.fromWei(this.PRICE, 'ether');
                console.log(_apep);
          
                let function_array = this.FUNCTION_NAME.split('(');
                let argm = function_array[1].split(')');
                let argss= argm[0].split(',');
                console.log(argss)
          
                var doTestFunc = helloWorld.methods[function_array[0]];
                let tes = [...argss]
          
                console.log(await doTestFunc(...tes).send({
                  gasLimit: gasPrice, 
                  to: contract_address,
                  from: address,
                  value: (parseInt(_apep)).toString(),
                }))
          
                console.log(chalk.green("Successfully minted!"));
          
            })
        } catch (e) {
          console.log(e);
        }
      }
}