import { Link } from 'react-router-dom'

function HomePage() {
    return (
        <main className="page-container">
            <section className="home-hero">
                <p className="home-subtitle">WELCOME TO TALABAT</p>

                <h1 className="home-title">
                    Your favorite food,
                    <br />
                    delivered to your door.
                </h1>

                <p className="home-description">
                    Discover restaurants, explore delicious meals,
                    and order your favorites with ease.
                </p>

                <Link to="/restaurants" className="btn home-button">
                    Explore Restaurants
                </Link>
            </section>
        </main>
    )
}

export default HomePage
