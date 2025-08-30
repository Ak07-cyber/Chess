// we need to validate the move which are being mapping and make sure to check the checkmate validation we can make our own validation but since we have the library we can extend the pre built library over here
import { Chess } from "chess.js";
import { WebSocket } from "ws";
import { GAME_OVER,INIT_GAME,MOVE } from "./messages.js";


// Game class here is repressenting a single chess game which might me running
export class Game{
    public player1:WebSocket;
    public player2:WebSocket;
    private board:Chess;
    private moveCount:number=0;
    private startTIme:Date;

    //creating the constructor
    constructor(player1:WebSocket,player2:WebSocket){
        this.player1=player1;
        this.player2=player2;
        this.board=new Chess();
        this.startTIme=new Date();

        //as soon as the users connect sending the initial state to both the connected user for the information 
        this.player1.send(JSON.stringify({
            type:INIT_GAME,
            payload:{
                color:"white"
            }}));
        this.player2.send(JSON.stringify({
            type:INIT_GAME,
            payload:{
                color:"black"
            }
        }));
    }
//process a move of a player
    public makeMove(socket: WebSocket, move: { from: string; to: string; }) {
        // Validate whose turn it is
        if (this.moveCount % 2 === 0 && socket !== this.player1) {// if other than player one then go inside block and return 
            return;
        }
        if (this.moveCount % 2 === 1 && socket !== this.player2) {//if other than player two then go inside and return 
            return;
        }

        try{
            this.board.move(move);
        }catch(e){
            console.log(e);
            return;
        }

        //checking if the game is over // using the chess library
        if(this.board.isGameOver()){
            const winner=this.board.turn()==="w" ?"black":"white";
            this.player1.send(JSON.stringify({
                type:GAME_OVER,
                payload:{
                    winner:{winner}
                }
            }))

            this.player2.send(JSON.stringify({
                type:GAME_OVER,
                payload:{
                    winner:{winner}
                }
            }))

            //determinining whose move it is using the move counter if even then player 1 and if odd then player 2
            if(this.moveCount%2==0){
                this.player1.send(JSON.stringify({
                    type:MOVE,
                    payload:move
                }))
            }else{
                this.player2.send(JSON.stringify({
                    type:MOVE,
                    payload:move
                }))
            }
        }
         this.moveCount++;
    }
};