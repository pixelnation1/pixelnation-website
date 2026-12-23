import Tracker from "./Tracker";
export const metadata={title:"Track a 3D print",robots:{index:false,follow:false}};
export default function TrackPage(){
  return <Tracker preview={process.env.VERCEL_ENV!=="production"}/>;
}
