// this class file helps in managing the games of the user and manages the multiple games which are running on the server ...

import { WebSocket } from "ws";
import { INIT_GAME,MOVE } from "./messages.js";
import { Game } from "./Game.js";

export class GameManager{
    private games:Game[];//an array of class type game which stores all the games which is running on the server
    private pendingUser:WebSocket | null;//storing the socket of the player who is waiting in the queue
    private users:WebSocket[];//stores all the users available on the server

    constructor(){
        this.games=[];
        this.pendingUser=null;
        this.users=[];
    }

    addUser(socket:WebSocket){//pushes the user who joined the server in the users array of the gameManager object
        this.users.push(socket);  
        //adding the handler function which handles the users moves 
        this.addHandler(socket);
    }

    removeUser(socket:WebSocket){// removing the user from the server when he exits the server
        this.users=this.users.filter(user=>user!==socket)// the user here stores the socket of the user
    }

    private addHandler(socket:WebSocket){
        socket.on("message",(data)=>{
            const message=JSON.parse(data.toString());

            if(message.type===INIT_GAME){
                if(this.pendingUser){//initialize a new as the pending user is currently to sockey with no socket hold in it..
                    //start a new game if there's a pending user
                    const game=new Game(this.pendingUser,socket)//current socket of the new user
                    this.games.push(game);
                    this.pendingUser=null;
                }else{//if the pending user is null
                    this.pendingUser=socket
                }
            }

            //handingling the players move
            if (message.type === MOVE) {
                const game = this.games.find(game => game.player1 === socket || game.player2 === socket);
                if (game) {
                    game.makeMove(socket, message.move);
                }
            }
        })
    }
}