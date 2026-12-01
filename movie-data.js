// Holds movie arrays to use for display and forms
const moviesNowShowing = [

        {
            id: 'clayface', 
            title: 'Clayface',
            genre: 'Horror',
            duration: '1h 48m',
            price: 14.00,
            image: 'images/clayface.jpg',
            description: "Rising Hollywood star Matt Hagen descends into a horrifying revenge-filled monster when scientific ambition strips him of his identity and humanity.",
            showtimes: ['18:30', '21:15']

        },

        {
            id: 'ebenezer', 
            title: 'Ebenezer',
            genre: 'Drama',
            duration: '1h 55m',
            price: 14.00,
            image: 'images/ebenezer.jpg',
            description: "A thrilling ghost story set in Dickens London, following one man's supernatural journey to face his past, present and future as he fights for a second chance at redemption.",
            showtimes: ['14:00', '16:30', '19:00']
        },

        {
            id: 'hunger-games', 
            title: 'The Hunger Games: Sunrise on the Reaping',
            genre: 'Action/Adventure',
            duration: '2h 38m',
            price: 14.00,
            image:'images/hunger-games.jpg',
            description: "Revisit the world of Panem 24 years before the events of The Hunger Games, starting on the morning of the reaping of the 50th Hunger Games, also known as the Second Quarter Quell.",
            showtimes: ['15:00', '17:30', '20:00']
        },

        {
            id: 'focker-in-law', 
            title: 'Focker in-Law',
            genre: 'Comedy',
            duration: '1h 45m',
            price: 14.00,
            image:'images/focker-in-law.jpg',
            description: "A young man named Henry, son of Greg and Pam Focker, faces family chaos when he decides to marry a strong-willed woman who appears to be his complete mismatch.",
            showtimes: ['14:30', '18:00']
        },

        {
            id: 'cat-in-hat', 
            title: 'The Cat in the Hat',
            genre: 'Animation',
            duration: '1h 53m',
            price: 12.50,
            image:'images/cat-in-the-hat.jpg',
            description: "Meet the Cat in the Hat you don't know in an all-new, epic adventure where mischief, magic and mayhem reign supreme.",
            showtimes: ['17:00', '21:30']
        },

        {
            id: 'godzilla', 
            title: 'Godzilla Minus Zero',
            genre: 'Action/Adventure',
            duration: '2h 15m',
            price: 14.00,
            image:'images/godzilla.jpg',
            description: "Set in 1949, the Shikishima family confronts a fresh catastrophe two years after surviving their previous ordeal with the legendary monster.",
            showtimes: ['15:40', '19:00', '22:05']
        }
  
    ];

    const moviesPrevShown = [
      {
        id: 'hail-mary', 
        title: 'Project Hail Mary',
        genre: 'Sci-Fi',
        image: 'images/hail-mary.jpg',
        trailer: 'https://youtu.be/m08TxIsFTRI?si=G6EGtdxjOAYRrCFl'
      },

      {
        id: 'mario-galaxy', 
        title: 'The Super Mario Galaxy Movie',
        genre: 'Animation',
        image: 'images/mario-galaxy.jpg',
        trailer: 'https://youtu.be/FdL2GorGdKc?si=V71KRuv6fVEqZVW9'
      },

      {
        id: 'michael', 
        title: 'Michael',
        genre: 'Music/Drama',
        image: 'images/michael.jpg',
        trailer: 'https://youtu.be/AuYmKbtnmEA?si=h8j4whWQEj_94TAM'
      },

      {
        id: 'obsession', 
        title: 'Obsession',
        genre: 'Horror',
        image: 'images/obsession.jpg',
        trailer: 'https://youtu.be/gMC8kkwbIQQ?si=MR-sks---xbtK89c'
      },

      {
        id: 'mando', 
        title: 'Star Wars: The Mandalorian and Grogu',
        genre: 'Sci-Fi/Adventure',
        image: 'images/mando.jpg',
        trailer: 'https://youtu.be/IHWlvwu8t1w?si=B6tH40BWzsT0Y0R0'
      },

      {
        id: 'backrooms', 
        title: 'Backrooms',
        genre: 'Sci-Fi/Horror',
        image: 'images/backrooms.jpg',
        trailer: 'https://youtu.be/0HjdiohVOik?si=b6Fr1aP6b9OyJn1j'
      },

      {
        id: 'odyssey', 
        title: 'The Odyssey',
        genre: 'Action/Adventure',
        image: 'images/odyssey.jpg',
        trailer: 'https://youtu.be/f_bKjZeJBBI?si=_KVqZ5BqcUpExLeW'
      },

      {
        id: 'spider-man', 
        title: 'Spider-Man: Brand New Day',
        genre: 'Action/Superhero',
        image: 'images/spider-man.jpg',
        trailer: 'https://youtu.be/8TZMtslA3UY?si=mlOPIxDgSAT7qnh6'
      },

      {
        id: 'island', 
        title: 'Forgotten Island',
        genre: 'Animation',
        image: 'images/island.jpg',
        trailer: 'https://youtu.be/a8RHqN93qfo?si=XzHL4vs-59Y2JP_r'
      },

      {
        id: 'wild-horse', 
        title: 'Wild Horse Nine',
        genre: 'Comedy/Thriller',
        image: 'images/wild-horse.jpg',
        trailer: 'https://youtu.be/Haw_sznA5aQ?si=MSRPVMTU2R1agGYc'
      }

    ]

    const moviesSoon =[
      {
        id: 'behemoth', 
        title: 'Behemoth!',
        genre: 'Drama/Music',
        release: 'December 4th',
        image: 'images/behemoth.jpg',
        trailer:'https://youtu.be/I6tMFYT9s7E?si=u1qj5eBdwagKcVne'
        },

      {
        id: 'dune', 
        title: 'Dune: Part Three',
        genre: 'Sci-Fi/Action',
        release: 'December 18th',
        image: 'images/dune.jpg',
        trailer:'https://youtu.be/NdvqHc56lE0?si=JFyHqimAZYiJEfCW'
        },
      
      {
        id: 'avengers', 
        title: 'Avengers: Doomsday',
        genre: 'Action/Superhero',
        release: 'December 18th',
        image: 'images/avengers.jpg',
        trailer:'https://youtu.be/irVNGjRFZGk?si=quqJ24tfPv8jqbFW'
        },
      
      {
        id: 'angry-birds', 
        title: 'The Angry Birds Movie 3',
        genre: 'Animation/Comedy',
        release: 'December 23rd',
        image: 'images/angry-birds.jpg',
        trailer:'https://youtu.be/a9DB_aUMzME?si=nBfZdMEszc0sVeLj'
        },
      
      {
        id: 'jumanji', 
        title: 'Jumanji: Open World',
        genre: 'Action/Adventure',
        release: 'December 25th',
        image: 'images/jumanji.jpg',
        trailer:'https://youtu.be/zhApeaHMvfs?si=iuvuGzLNVQFhdbZ_'
        },
      
      {
        id: 'werwulf', 
        title: 'Werwulf',
        genre: 'Drama/Horror',
        release: 'December 25th',
        image: 'images/werwulf.jpg',
        trailer:'https://youtu.be/cmjpadVj-Vk?si=CcHhdC7rQF65HO6X'
        },
     


    ];