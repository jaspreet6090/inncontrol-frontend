export default function Footer() {
    return (
        <footer className="bg-background border-t  ">
            <div className="container">
           <span className="text-sm text-center block"> &copy; {new Date().getFullYear()} InnControl. All rights reserved.</span>
            </div>
        </footer>
    );
}