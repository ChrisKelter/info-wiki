# Informatik Wiki
For this application, you need to have at least *Gradle 6.0.1*, as well as *Java 13* installed on your system. 

## Start application (development)
- start the *Angular* application with `ng serve`
- start the *Spring Boot* application with `gradle bootrun` with the  `dev` profile

## Deploy application
- deploy the *Angluar* application with `ng build --prod`
- deploy the *Spring boot* application with `gradle bootJar`

## Usage in development mode
Start the application and
- the *Angular application* is available at [http://localhost:4200/](http://localhost:4200/)
- the *Spring Boot* application is available at [http://localhost:9090/](http://localhost:9090/)

The following test accounts are available:
| username | email | password | role |
|   ---   |   ---   |     ---   |    ---     |
| `admin` |`wiki.admin@kelter.at` | `1234!Admin` | `ADMIN`    |
| `user1` |`wiki.user1@kelter.at` | `1234!User1` | `STUDENT` |
| `max`  | `wiki.max@kelter.at`| `1234!Max` | `STUDENT`  |

# Technologies and frameworks
- **BACKEND (Persistenz, Anwendungslogik, etc.)**
  - *Buildprozess*: Gradle 6.0.1
  - *Framework*: Spring Boot 2.2.4
  - *Java*: JDK / OPEN JDK 13
- **FRONTEND (UI)**
  - *Package manager*: npm
  - *Framework*: Angular 9.1.1 
  - *UI Components*: Angular Material 8.2.3
  - *SCSS Compiler*: node-sass 4.14.0
