import logo from '../assets/logo.png';


const Header = () => {
    return (
        <header className="bg-light">
            <div className="p-3 row align-items-center">
                <div className="col-2">
                    <img src={logo} alt="" />
                </div>
                <div className="col-10 text-end">
                    <h1>CHISTES AZARQUIEL</h1>
                </div>
            </div>
        </header>
    );
}
export default Header;
