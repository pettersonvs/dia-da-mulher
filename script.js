// ===== SCROLL PARA PRÓXIMA SEÇÃO =====
function scrollToNext() {
    const playerSection = document.querySelector('.player-section');
    playerSection.scrollIntoView({ behavior: 'smooth' });
}

// ===== PLAYER PAGE =====
document.addEventListener('DOMContentLoaded', function() {
    // Elementos do player
    const playBtn = document.querySelector('.play-btn');
    const progressBar = document.querySelector('.progress-bar');
    const progressFill = document.querySelector('.progress-fill');
    const progressDot = document.querySelector('.progress-dot');
    const currentTimeEl = document.querySelector('.time-current');
    const totalTimeEl = document.querySelector('.time-total');
    const audioElement = document.getElementById('audio');

    // Configurar áudio com os controles corretos
    audioElement.src = 'VITINHO - Sobrenome (Ao Vivo) Feat. Péricles - VITINHO (youtube).mp3';
    audioElement.preload = 'auto';

    let isPlaying = false;

    // Formato de tempo
    function formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }

    // Atualizar progresso
    function updateProgress() {
        const currentTime = audioElement.currentTime;
        const duration = audioElement.duration;
        const percentage = (currentTime / duration) * 100;

        progressFill.style.width = percentage + '%';
        progressDot.style.left = percentage + '%';
        currentTimeEl.textContent = formatTime(currentTime);
    }

    // Quando carregar os metadados
    audioElement.addEventListener('loadedmetadata', function() {
        totalTimeEl.textContent = formatTime(audioElement.duration);
    });

    // Atualizar barra enquanto toca
    audioElement.addEventListener('timeupdate', updateProgress);

    // Quando termina
    audioElement.addEventListener('ended', function() {
        isPlaying = false;
        playBtn.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>';
    });

    // Tratamento de erro
    audioElement.addEventListener('error', function(e) {
        console.error('Erro ao carregar áudio:', e);
        alert('Erro ao carregar a música. Verifique se o arquivo está na pasta correta.');
    });

    // Play/Pause
    playBtn.addEventListener('click', function() {
        try {
            if (audioElement.paused) {
                const playPromise = audioElement.play();
                if (playPromise !== undefined) {
                    playPromise.then(() => {
                        isPlaying = true;
                        playBtn.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6z"></path><path d="M14 4h4v16h-4z"></path></svg>';
                    }).catch(err => {
                        console.error('Erro ao iniciar reprodução:', err);
                        alert('Não consegui tocar a música. Tente novamente.');
                    });
                }
            } else {
                audioElement.pause();
                isPlaying = false;
                playBtn.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>';
            }
        } catch (e) {
            console.error('Erro no play/pause:', e);
        }
    });

    // Progress bar click (pular para ponto)
    progressBar.addEventListener('click', function(e) {
        const rect = progressBar.getBoundingClientRect();
        const percentage = (e.clientX - rect.left) / rect.width;
        audioElement.currentTime = percentage * audioElement.duration;
        updateProgress();
    });

    // Volume
    const volumeBar = document.getElementById('volumeBar');
    const volumeFill = document.getElementById('volumeFill');
    const volumeDot = document.getElementById('volumeDot');
    const volumeLabel = document.getElementById('volumeLabel');
    const volumeIcon = document.getElementById('volumeIcon');

    let isDraggingVolume = false;
    let lastVolume = 0.7;

    // Função para atualizar volume visualmente
    function updateVolumeDisplay(volume) {
        const percentage = volume * 100;
        volumeFill.style.width = percentage + '%';
        volumeDot.style.left = percentage + '%';
        volumeLabel.textContent = Math.round(percentage) + '%';
        audioElement.volume = volume;
        lastVolume = volume;

        // Mudar ícone baseado no volume
        if (volume === 0) {
            volumeIcon.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>';
        } else if (volume < 0.5) {
            volumeIcon.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a7 7 0 0 1 0 9.9"></path></svg>';
        } else {
            volumeIcon.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a7 7 0 0 1 0 9.9"></path><path d="M19.07 4.93a11 11 0 0 1 0 15.66"></path></svg>';
        }
    }

    // Click no volume bar
    volumeBar.addEventListener('click', function(e) {
        const rect = volumeBar.getBoundingClientRect();
        const percentage = (e.clientX - rect.left) / rect.width;
        const volume = Math.min(1, Math.max(0, percentage));
        updateVolumeDisplay(volume);
    });

    // Drag no volume bar
    volumeBar.addEventListener('mousedown', function(e) {
        isDraggingVolume = true;
        const rect = volumeBar.getBoundingClientRect();
        const percentage = (e.clientX - rect.left) / rect.width;
        const volume = Math.min(1, Math.max(0, percentage));
        updateVolumeDisplay(volume);
    });

    document.addEventListener('mousemove', function(e) {
        if (isDraggingVolume) {
            const volumeBars = document.getElementById('volumeBar');
            const rect = volumeBars.getBoundingClientRect();
            const percentage = (e.clientX - rect.left) / rect.width;
            const volume = Math.min(1, Math.max(0, percentage));
            updateVolumeDisplay(volume);
        }
    });

    document.addEventListener('mouseup', function() {
        isDraggingVolume = false;
    });

    // Clique no ícone para mutar/desmutar
    volumeIcon.addEventListener('click', function() {
        if (audioElement.volume === 0) {
            updateVolumeDisplay(lastVolume);
        } else {
            updateVolumeDisplay(0);
        }
    });

    // Botões de ação
    const actionBtns = document.querySelectorAll('.action-btn');
    actionBtns.forEach((btn, index) => {
        btn.addEventListener('click', function() {
            if (index === 0) {
                // Like button
                btn.style.opacity = btn.style.opacity === '0.5' ? '1' : '0.5';
                btn.style.color = btn.style.opacity === '0.5' ? '#b3b3b3' : '#ff006e';
            } else if (index === 1) {
                // Share button
                alert('🎵 Compartilhar: Eu te amo - Uma celebração de força e inspiração');
            }
        });
    });

    // Control buttons
    const controlBtns = document.querySelectorAll('.control-btn:not(.play-btn)');
    let repeatMode = 0; // 0=off, 1=repeat all, 2=repeat one

    controlBtns.forEach((btn, index) => {
        btn.addEventListener('click', function() {
            if (index === 0) {
                // Shuffle
                btn.style.opacity = btn.style.opacity === '0.5' ? '1' : '0.5';
            } else if (index === 1) {
                // Anterior (recuar 15 segundos ou ir para 0)
                audioElement.currentTime = Math.max(0, audioElement.currentTime - 15);
                updateProgress();
            } else if (index === 2) {
                // Próxima (avançar 15 segundos)
                audioElement.currentTime = Math.min(audioElement.duration, audioElement.currentTime + 15);
                updateProgress();
            } else if (index === 3) {
                // Repeat
                repeatMode = (repeatMode + 1) % 3;
                if (repeatMode === 0) {
                    btn.style.opacity = '0.5';
                } else {
                    btn.style.opacity = '1';
                }
            }
        });
    });

    // Queue button
    document.querySelector('.queue-btn').addEventListener('click', function() {
        alert('🎵 Próximas músicas:\n\n1. Mulheres Especiais\n2. Força e Inspiração\n3. Celebração\n4. Dia Especial');
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.code === 'Space') {
            e.preventDefault();
            playBtn.click();
        }
    });

    // Definir volume padrão em 70%
    updateVolumeDisplay(0.7);
});

// ===== TIMER DO RELACIONAMENTO =====
document.addEventListener('DOMContentLoaded', function() {
    // Data de início do relacionamento
    const startDate = new Date('2024-06-15'); // Mude para a data correta

    function updateTimer() {
        const now = new Date();
        const difference = now - startDate;

        // Calcular unidades
        const seconds = Math.floor((difference / 1000) % 60);
        const minutes = Math.floor((difference / (1000 * 60)) % 60);
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));

        // Calcular meses e anos
        let years = 0;
        let months = 0;
        let daysRemaining = days;

        years = Math.floor(days / 365);
        daysRemaining = days % 365;

        months = Math.floor(daysRemaining / 30);
        daysRemaining = daysRemaining % 30;

        // Atualizar elementos
        const timerElements = {
            'years': years,
            'months': months,
            'days': daysRemaining,
            'hours': hours,
            'minutes': minutes,
            'seconds': seconds
        };

        Object.keys(timerElements).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.textContent = timerElements[key];
            }
        });
    }

    // Atualizar inicialmente
    updateTimer();

    // Atualizar a cada segundo
    setInterval(updateTimer, 1000);
});

// ===== CARROSSEL DE FOTOS =====
document.addEventListener('DOMContentLoaded', function() {
    let currentSlide = 0;
    const slides = document.querySelectorAll('.carousel-slide');
    const indicators = document.querySelectorAll('.indicator');
    const totalSlides = slides.length;
    let carouselInterval;
    let carouselTimeout;
    let isCarouselAutoAdvancing = true;
    const carouselDelay = 4000; // 4 segundos

    function showSlide(index) {
        // Garantir que o índice está dentro do intervalo válido
        if (index >= totalSlides) {
            currentSlide = 0;
        } else if (index < 0) {
            currentSlide = totalSlides - 1;
        } else {
            currentSlide = index;
        }

        // Remover classe active de todos os slides e indicadores
        slides.forEach(slide => slide.classList.remove('active'));
        indicators.forEach(indicator => indicator.classList.remove('active'));

        // Adicionar classe active ao slide e indicador atual
        slides[currentSlide].classList.add('active');
        indicators[currentSlide].classList.add('active');
    }

    function startCarouselAutoAdvance() {
        if (isCarouselAutoAdvancing) {
            carouselInterval = setInterval(function() {
                if (isCarouselAutoAdvancing) {
                    showSlide(currentSlide + 1);
                }
            }, carouselDelay);
        }
    }

    function stopCarouselAutoAdvance() {
        clearInterval(carouselInterval);
        clearTimeout(carouselTimeout);
    }

    // Botão anterior
    document.querySelector('.carousel-prev').addEventListener('click', function() {
        isCarouselAutoAdvancing = false;
        stopCarouselAutoAdvance();
        showSlide(currentSlide - 1);

        clearTimeout(carouselTimeout);
        carouselTimeout = setTimeout(function() {
            isCarouselAutoAdvancing = true;
            startCarouselAutoAdvance();
        }, 3000); // Retoma após 3 segundos de inatividade
    });

    // Botão próximo
    document.querySelector('.carousel-next').addEventListener('click', function() {
        isCarouselAutoAdvancing = false;
        stopCarouselAutoAdvance();
        showSlide(currentSlide + 1);

        clearTimeout(carouselTimeout);
        carouselTimeout = setTimeout(function() {
            isCarouselAutoAdvancing = true;
            startCarouselAutoAdvance();
        }, 3000); // Retoma após 3 segundos de inatividade
    });

    // Indicadores clicáveis
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', function() {
            isCarouselAutoAdvancing = false;
            stopCarouselAutoAdvance();
            showSlide(index);

            clearTimeout(carouselTimeout);
            carouselTimeout = setTimeout(function() {
                isCarouselAutoAdvancing = true;
                startCarouselAutoAdvance();
            }, 3000); // Retoma após 3 segundos de inatividade
        });
    });

    // Inicializar o primeiro slide como ativo
    showSlide(0);

    // Iniciar o auto-advance do carrossel
    startCarouselAutoAdvance();
});

// ===== AUTO-SCROLL COM BARRA DE PROGRESSO INSTAGRAM STYLE =====
document.addEventListener('DOMContentLoaded', function() {
    const sections = document.querySelectorAll('.hero-section');
    const progressContainer = document.getElementById('storyProgressContainer');
    const skipBtn = document.getElementById('skipActionBtn');
    const prevBtn = document.getElementById('prevSectionBtn');
    const pausePlayBtn = document.getElementById('pausePlayBtn');
    const restartBtn = document.getElementById('restartBtn');
    const totalSections = sections.length;

    let currentSectionIndex = 0;
    let progressInterval;
    let animationTimeout; // Para rastrear o timeout de animação
    let isAutoScrolling = true;
    const timePerSection = 7000; // 7 segundos por seção
    let timeElapsed = 0;
    const animationDelay = 3000; // 3 segundos de delay para animações

    // Criar barras de progresso para cada seção
    function createProgressBars() {
        progressContainer.innerHTML = '';
        for (let i = 0; i < totalSections; i++) {
            const bar = document.createElement('div');
            bar.className = 'story-progress-bar';
            const fill = document.createElement('div');
            fill.className = 'story-progress-fill';
            bar.appendChild(fill);
            progressContainer.appendChild(bar);
        }
    }

    // Atualizar barra de progresso da seção atual
    function updateProgressBar() {
        const bars = document.querySelectorAll('.story-progress-bar');
        bars.forEach((bar, idx) => {
            const fill = bar.querySelector('.story-progress-fill');
            if (idx < currentSectionIndex) {
                // Seções anteriores completadas - 100%
                fill.style.width = '100%';
            } else if (idx === currentSectionIndex) {
                // Seção atual - anima baseado no tempo decorrido
                const percentage = (timeElapsed / timePerSection) * 100;
                fill.style.width = percentage + '%';
            } else {
                // Seções futuras - 0%
                fill.style.width = '0%';
            }
        });
    }

    function scrollToSection(index) {
        if (index >= totalSections) {
            currentSectionIndex = totalSections - 1;
        } else if (index < 0) {
            currentSectionIndex = 0;
        } else {
            currentSectionIndex = index;
        }

        // Remove active-section class de todas as seções
        sections.forEach(section => section.classList.remove('active-section'));

        // Smooth scroll with custom duration (2500ms)
        const targetElement = sections[currentSectionIndex];
        const targetPosition = targetElement.offsetTop;
        const startPosition = window.scrollY;
        const distance = targetPosition - startPosition;
        const duration = 2500; // 2.5 seconds for smooth transition
        let start = null;

        function easeInOutCubic(t) {
            return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
        }

        function animateScroll(currentTime) {
            if (start === null) start = currentTime;
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            const ease = easeInOutCubic(progress);

            window.scrollTo(0, startPosition + distance * ease);

            if (progress < 1) {
                requestAnimationFrame(animateScroll);
            }
        }

        requestAnimationFrame(animateScroll);

        // Adiciona active-section class após um pequeno delay para garantir que a seção está visível
        setTimeout(() => {
            sections[currentSectionIndex].classList.add('active-section');
        }, 100);

        timeElapsed = 0;
        updateProgressBar();
    }

    function startAutoScroll() {
        if (isAutoScrolling && currentSectionIndex < totalSections - 1) {
            // Delay para as animações completarem antes de iniciar o countdown
            animationTimeout = setTimeout(() => {
                if (!isAutoScrolling) return; // Verifica se ainda está em auto-scroll mode

                progressInterval = setInterval(function() {
                    if (!isAutoScrolling) return;

                    timeElapsed += 50;
                    updateProgressBar();

                    if (timeElapsed >= timePerSection) {
                        currentSectionIndex++;
                        if (currentSectionIndex >= totalSections - 1) {
                            // Chegou na última seção - para
                            currentSectionIndex = totalSections - 1;
                            updateProgressBar();
                            scrollToSection(currentSectionIndex);
                            pauseAutoScroll();
                            isAutoScrolling = false;
                            updatePauseButton();
                        } else {
                            scrollToSection(currentSectionIndex);
                        }
                    }
                }, 50);
            }, animationDelay);
        }
    }

    function pauseAutoScroll() {
        clearInterval(progressInterval);
        clearTimeout(animationTimeout);
    }

    function updatePauseButton() {
        if (isAutoScrolling) {
            pausePlayBtn.classList.add('playing');
            pausePlayBtn.title = 'Pausar';
        } else {
            pausePlayBtn.classList.remove('playing');
            pausePlayBtn.title = 'Retomar';
        }
    }

    // Criar barras inicialmente
    createProgressBars();

    // Adiciona a classe active-section à primeira seção
    sections[0].classList.add('active-section');

    // Inicia auto-scroll
    startAutoScroll();
    updatePauseButton();

    // Pausa quando o usuário interage (scroll manual)
    let scrollTimeout;
    window.addEventListener('scroll', function() {
        // Não retoma auto-scroll se já está na última seção
        if (currentSectionIndex >= totalSections - 1) {
            return;
        }

        isAutoScrolling = false;
        pauseAutoScroll();
        updatePauseButton();

        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(function() {
            // Verifica novamente se não está na última seção antes de retomar
            if (currentSectionIndex < totalSections - 1) {
                isAutoScrolling = true;
                startAutoScroll();
                updatePauseButton();
            }
        }, 3000); // Retoma após 3 segundos de inatividade
    });

    // Botão de skip para próxima seção
    skipBtn.addEventListener('click', function() {
        if (currentSectionIndex < totalSections - 1) {
            isAutoScrolling = false;
            pauseAutoScroll();
            clearTimeout(scrollTimeout);

            currentSectionIndex++;
            scrollToSection(currentSectionIndex);
            updatePauseButton();

            if (currentSectionIndex < totalSections - 1) {
                isAutoScrolling = true;
                startAutoScroll();
                updatePauseButton();
            } else {
                isAutoScrolling = false;
                updateProgressBar();
                updatePauseButton();
            }
        }
    });

    // Botão de seção anterior
    prevBtn.addEventListener('click', function() {
        if (currentSectionIndex > 0) {
            isAutoScrolling = false;
            pauseAutoScroll();
            clearTimeout(scrollTimeout);

            currentSectionIndex--;
            scrollToSection(currentSectionIndex);
            updatePauseButton();

            if (currentSectionIndex < totalSections - 1) {
                isAutoScrolling = true;
                setTimeout(startAutoScroll, 500);
                updatePauseButton();
            }
        }
    });

    // Botão de pause/play
    pausePlayBtn.addEventListener('click', function() {
        if (currentSectionIndex < totalSections - 1) {
            isAutoScrolling = !isAutoScrolling;

            if (isAutoScrolling) {
                startAutoScroll();
            } else {
                pauseAutoScroll();
            }

            updatePauseButton();
            clearTimeout(scrollTimeout);
        }
    });

    // Botão de restart
    restartBtn.addEventListener('click', function() {
        isAutoScrolling = false;
        pauseAutoScroll();
        clearTimeout(scrollTimeout);

        currentSectionIndex = 0;
        scrollToSection(currentSectionIndex);
        updatePauseButton();

        // Inicia auto-scroll novamente
        isAutoScrolling = true;
        setTimeout(startAutoScroll, 500);
        updatePauseButton();
    });
});
