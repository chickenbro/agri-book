/* Browser-local mock persistence. Preserve existing keys and data revisions.
 * The API implementation will replace this synchronous adapter at the service boundary.
 */
const mockStore=Object.freeze({
 mode:'local-mock',
 read(key){const raw=localStorage.getItem(mockStorageKey(key));return raw===null?null:JSON.parse(raw)},
 write(key,value){localStorage.setItem(mockStorageKey(key),JSON.stringify(value))}
});

function mockStorageKey(key){const scope=typeof window!=="undefined"&&window.__AGRI_ACCOUNT?.scope;return scope?"agri-user:"+scope+":"+key:key}
