import ReactDOM from 'react-dom';
import App from './App';
import './index.css';

// The reference starts React 18 with this older render call instead of createRoot.
// The two time screen updates slightly differently, so this build uses the same one.
ReactDOM.render(<App />, document.getElementById('root'));
