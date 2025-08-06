import { Component, HostListener, OnInit } from '@angular/core';

@Component({
  selector: 'app-game',
  templateUrl: './game.component.html',
  styleUrls: ['./game.component.scss']
})
export class GameComponent implements OnInit {
  gravity = 2;
  lift = 35;
  moneyY = 200;
  velocity = 0;

  pipes: any[] = [];
  pipeInterval: any;
  gameLoop: any;
  score = 0;

  cashSound!: HTMLAudioElement;

  ngOnInit() {
    this.cashSound = new Audio('assets/sounds/cash.mp3');
    this.startGame();
  }

  startGame() {
    // Önce oyun değişkenlerini sıfırla
    this.pipes = [];
    this.score = 0;
    this.moneyY = 200;
    this.velocity = 0;

    this.spawnPipes();

    this.gameLoop = setInterval(() => {
      // Para kesesi hareketi
      this.velocity += this.gravity;
      this.moneyY += this.velocity;

      // Yere çarpma kontrolü
      if (this.moneyY > 440) {
        this.moneyY = 440;
        this.gameOver();
      }
      // Yukarı sınır
      if (this.moneyY < 0) {
        this.moneyY = 0;
      }

      // Boruların hareketi
      this.pipes.forEach(pipe => {
        pipe.x -= 2;

        // Skor kontrolü
        if (!pipe.passed && pipe.x + 50 < 50) {
          pipe.passed = true;
          this.score++;
          this.cashSound.play();
        }

        // Çarpışma kontrolü
        if (
          // Üst boruya çarpma
          (50 + 40 > pipe.x && 50 < pipe.x + 50 && this.moneyY < pipe.topHeight) ||
          // Alt boruya çarpma
          (50 + 40 > pipe.x && 50 < pipe.x + 50 && this.moneyY + 40 > pipe.bottomY)
        ) {
          this.gameOver();
        }
      });

      // Ekrandan çıkan boruları temizle
      this.pipes = this.pipes.filter(pipe => pipe.x > -60);
    }, 20);
  }



  spawnPipes() {
    this.pipeInterval = setInterval(() => {
      const topHeight = Math.floor(Math.random() * 200) + 50; //ÜST BORU YÜKSEKLİK
      const gap = 120; // BORULAR ARASINDAKİ BOŞLUK
      const bottomHeight = 480 - topHeight - gap;

      this.pipes.push({
        x: 400, // sağdan sola hareket edecek
        topHeight,
        bottomHeight,
        bottomY: topHeight + gap,
        passed: false

      });
    }, 2000);
  }

  @HostListener('window:keydown', ['$event'])
  handleJump(event: KeyboardEvent) {
    if (event.code === 'Space') {
      this.velocity = -this.lift;
    }
  }

  gameOver() {
    clearInterval(this.gameLoop);
    clearInterval(this.pipeInterval);
    // Basit alert yerine ekran üstüne yazı da ekleyebiliriz
    alert(`Oyun bitti! Skorun: ${this.score}`);
  }
}
