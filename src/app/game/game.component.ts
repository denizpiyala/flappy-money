import { Component, HostListener, OnInit } from '@angular/core';

interface Pipe {
  x: number;
  topHeight: number;
  bottomHeight: number;
  passed: boolean;
}

@Component({
  standalone: true,
  selector: 'app-game',
  templateUrl: './game.component.html',
  styleUrls: ['./game.component.scss']
})
export class GameComponent implements OnInit {

  gravity = 2;
  lift = 35;
  moneyY = 200;
  velocity = 0;

  pipes: Pipe[] = [];
  score = 0;
  gameLoop: any;
  pipeInterval: any;

  cashSound!: HTMLAudioElement;

  ngOnInit() {
    this.cashSound = new Audio('assets/sounds/cash.mp3');
    this.startGame();
  }

  startGame() {
  this.pipes = [];
  this.score = 0;
  this.moneyY = 200;
  this.velocity = 0;

  this.addPipe();
  console.log('İlk pipe eklendi:', this.pipes); // <<< burası kontrol için

  this.spawnPipes();

  this.gameLoop = setInterval(() => {
    this.velocity += this.gravity;
    this.moneyY += this.velocity;

    if (this.moneyY > 440) {
      this.moneyY = 440;
      this.gameOver();
    }
    if (this.moneyY < 0) {
      this.moneyY = 0;
    }

    this.pipes.forEach(pipe => {
      pipe.x -= 2;

      if (!pipe.passed && pipe.x + 50 < 50) {
        pipe.passed = true;
        this.score++;
        this.cashSound.play();
      }

      if (this.checkCollision(pipe)) {
        this.gameOver();
      }
    });

    console.log('Pipes güncel:', this.pipes); // <<< burada da göreceğiz

    this.pipes = this.pipes.filter(pipe => pipe.x > -60);
  }, 20);
}

  addPipe() {
    const topHeight = Math.floor(Math.random() * 200) + 50;
    const gap = 120;
    const bottomHeight = 480 - topHeight - gap;

    this.pipes.push({
      x: 400,
      topHeight: topHeight,
      bottomHeight: bottomHeight,
      passed: false
    });
  }

  spawnPipes() {
    this.pipeInterval = setInterval(() => {
      this.addPipe();
    }, 2000);
  }

  checkCollision(pipe: Pipe): boolean {
    const moneyX = 50; // para kesesinin X pozisyonu
    const moneySize = 40;

    // Üst boru çarpışması
    if (
      moneyX < pipe.x + 50 &&
      moneyX + moneySize > pipe.x &&
      this.moneyY < pipe.topHeight
    ) {
      return true;
    }

    // Alt boru çarpışması
    if (
      moneyX < pipe.x + 50 &&
      moneyX + moneySize > pipe.x &&
      this.moneyY + moneySize > (480 - pipe.bottomHeight)
    ) {
      return true;
    }

    return false;
  }

  gameOver() {
    clearInterval(this.gameLoop);
    clearInterval(this.pipeInterval);
    alert(`Oyun bitti! Skorun: ${this.score}`);
  }

  @HostListener('window:keydown', ['$event'])
  handleJump(event: KeyboardEvent) {
    if (event.code === 'Space') {
      this.velocity = -this.lift;
    }
  }
}