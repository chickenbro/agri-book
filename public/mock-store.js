/* Browser-local mock persistence. Preserve existing keys and data revisions.
 * The API implementation will replace this synchronous adapter at the service boundary.
 */
const mockStore=Object.freeze({
 mode:'local-mock',
 read(key){const raw=localStorage.getItem(key);return raw===null?null:JSON.parse(raw)},
 write(key,value){localStorage.setItem(key,JSON.stringify(value))}
});
