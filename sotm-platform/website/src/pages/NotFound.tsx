import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import Stage from '../components/Stage'

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found" description="The page you were looking for does not exist." />
      <Stage
        look="navy" lines={['Not *here*']} lede="The link may have changed. Go home or find a message."
      >
        <Link to="/" className="btn-sun">
          Go home
        </Link>
        <Link to="/messages" className="link">
          Find a message
        </Link>
      </Stage>
    </>
  )
}
