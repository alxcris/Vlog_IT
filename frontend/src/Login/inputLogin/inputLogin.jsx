import "./inputLogin.css"
export default function InputFunction(props){

    const {text, image, setThing, type = "text"} = props;

    const handleChange = (e) => {
        setThing(e.target.value);
    }

    return(
    <div className="inputLogin-wrapper">
      <img src={image} alt="" />
      <input type={type} placeholder={text} onChange={handleChange} />
    </div>
    )
}